//! A single-line text field with selection, clipboard and IME support.

use std::ops::Range;

use gpui::{
    App, Bounds, ClipboardItem, Context, CursorStyle, ElementInputHandler, Entity,
    EntityInputHandler, EventEmitter, FocusHandle, Focusable, GlobalElementId, KeyBinding,
    LayoutId, MouseButton, MouseDownEvent, MouseMoveEvent, MouseUpEvent, PaintQuad, Pixels, Point,
    ShapedLine, SharedString, Style, TextRun, UTF16Selection, UnderlineStyle, Window, actions, div,
    fill, point, prelude::*, px, relative, size,
};
use unicode_segmentation::UnicodeSegmentation as _;

use super::theme;

actions!(
    text_input,
    [
        Backspace,
        Delete,
        DeleteWord,
        Left,
        Right,
        WordLeft,
        WordRight,
        SelectLeft,
        SelectRight,
        SelectWordLeft,
        SelectWordRight,
        SelectAll,
        Home,
        End,
        SelectHome,
        SelectEnd,
        Paste,
        Cut,
        Copy,
        Submit
    ]
);

const CONTEXT: &str = "TextInput";

pub fn bind_keys(cx: &mut App) {
    let context = Some(CONTEXT);
    cx.bind_keys([
        KeyBinding::new("backspace", Backspace, context),
        KeyBinding::new("shift-backspace", Backspace, context),
        KeyBinding::new("ctrl-backspace", DeleteWord, context),
        KeyBinding::new("delete", Delete, context),
        KeyBinding::new("left", Left, context),
        KeyBinding::new("right", Right, context),
        KeyBinding::new("ctrl-left", WordLeft, context),
        KeyBinding::new("ctrl-right", WordRight, context),
        KeyBinding::new("shift-left", SelectLeft, context),
        KeyBinding::new("shift-right", SelectRight, context),
        KeyBinding::new("ctrl-shift-left", SelectWordLeft, context),
        KeyBinding::new("ctrl-shift-right", SelectWordRight, context),
        KeyBinding::new("ctrl-a", SelectAll, context),
        KeyBinding::new("home", Home, context),
        KeyBinding::new("end", End, context),
        KeyBinding::new("shift-home", SelectHome, context),
        KeyBinding::new("shift-end", SelectEnd, context),
        KeyBinding::new("ctrl-v", Paste, context),
        KeyBinding::new("ctrl-c", Copy, context),
        KeyBinding::new("ctrl-x", Cut, context),
        KeyBinding::new("enter", Submit, context),
    ]);
}

pub enum TextInputEvent {
    Changed,
    /// Enter was pressed.
    Submitted,
}

pub struct TextInput {
    focus: FocusHandle,
    content: SharedString,
    placeholder: SharedString,
    /// Accessible name.
    label: SharedString,
    selection: Range<usize>,
    reversed: bool,
    /// Text an input method is still composing.
    marked: Option<Range<usize>>,
    line: Option<ShapedLine>,
    bounds: Option<Bounds<Pixels>>,
    /// How far long text is shifted left to keep the cursor visible.
    shift: Pixels,
    selecting: bool,
}

impl EventEmitter<TextInputEvent> for TextInput {}

impl TextInput {
    pub fn new(content: &str, cx: &mut Context<Self>) -> Self {
        Self {
            focus: cx.focus_handle().tab_stop(true).tab_index(0),
            content: content.to_owned().into(),
            placeholder: SharedString::default(),
            label: SharedString::default(),
            selection: 0..0,
            reversed: false,
            marked: None,
            line: None,
            bounds: None,
            shift: px(0.),
            selecting: false,
        }
    }

    pub fn text(&self) -> &str {
        &self.content
    }

    /// Replaces the text without reporting it as a change.
    pub fn set_text(&mut self, text: &str, cx: &mut Context<Self>) {
        if self.content.as_ref() != text {
            self.content = text.to_owned().into();
            self.selection = text.len()..text.len();
            self.marked = None;
            cx.notify();
        }
    }

    pub fn set_texts(
        &mut self,
        placeholder: impl Into<SharedString>,
        label: impl Into<SharedString>,
        cx: &mut Context<Self>,
    ) {
        self.placeholder = placeholder.into();
        self.label = label.into();
        cx.notify();
    }

    fn cursor(&self) -> usize {
        if self.reversed {
            self.selection.start
        } else {
            self.selection.end
        }
    }

    fn move_to(&mut self, offset: usize, window: &Window, cx: &mut Context<Self>) {
        self.selection = offset..offset;
        self.reversed = false;
        window.notify_text_selection_changed(&self.focus);
        cx.notify();
    }

    fn select_to(&mut self, offset: usize, window: &Window, cx: &mut Context<Self>) {
        if self.reversed {
            self.selection.start = offset;
        } else {
            self.selection.end = offset;
        }
        if self.selection.end < self.selection.start {
            self.reversed = !self.reversed;
            self.selection = self.selection.end..self.selection.start;
        }
        window.notify_text_selection_changed(&self.focus);
        cx.notify();
    }

    /// Moves the cursor, or drops the selection toward `edge`.
    fn step(&mut self, target: usize, edge: usize, window: &Window, cx: &mut Context<Self>) {
        let offset = if self.selection.is_empty() {
            target
        } else {
            edge
        };
        self.move_to(offset, window, cx);
    }

    fn before(&self, offset: usize) -> usize {
        self.content[..offset]
            .grapheme_indices(true)
            .next_back()
            .map_or(0, |(index, _)| index)
    }

    fn after(&self, offset: usize) -> usize {
        self.content[offset..]
            .graphemes(true)
            .next()
            .map_or(offset, |next| offset + next.len())
    }

    fn word_before(&self, offset: usize) -> usize {
        self.content[..offset]
            .unicode_word_indices()
            .next_back()
            .map_or(0, |(index, _)| index)
    }

    fn word_after(&self, offset: usize) -> usize {
        self.content[offset..]
            .unicode_word_indices()
            .next()
            .map_or(self.content.len(), |(index, word)| {
                offset + index + word.len()
            })
    }

    /// Deletes the selection, or everything up to `offset`.
    fn delete_to(&mut self, offset: usize, window: &mut Window, cx: &mut Context<Self>) {
        if self.selection.is_empty() {
            self.select_to(offset, window, cx);
        }
        self.replace_text_in_range(None, "", window, cx);
    }

    fn copy(&self, cx: &mut Context<Self>) {
        if !self.selection.is_empty() {
            let text = self.content[self.selection.clone()].to_string();
            cx.write_to_clipboard(ClipboardItem::new_string(text));
        }
    }

    fn paste(&mut self, _: &Paste, window: &mut Window, cx: &mut Context<Self>) {
        if let Some(text) = cx.read_from_clipboard().and_then(|item| item.text()) {
            let line = text
                .split(['\r', '\n'])
                .filter(|line| !line.is_empty())
                .collect::<Vec<_>>();
            self.replace_text_in_range(None, &line.join(" "), window, cx);
        }
    }

    fn index_at(&self, position: Point<Pixels>) -> usize {
        match (&self.bounds, &self.line) {
            (Some(bounds), Some(line)) if !self.content.is_empty() => {
                line.closest_index_for_x(position.x - bounds.left() + self.shift)
            }
            _ => 0,
        }
    }

    fn on_mouse_down(
        &mut self,
        event: &MouseDownEvent,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        window.focus(&self.focus, cx);
        let index = self.index_at(event.position);
        match event.click_count {
            1 if event.modifiers.shift => self.select_to(index, window, cx),
            1 => self.move_to(index, window, cx),
            2 => {
                let end = self.word_after(index);
                self.move_to(self.word_before(end), window, cx);
                self.select_to(end, window, cx);
            }
            _ => self.select_everything(window, cx),
        }
        self.selecting = event.click_count == 1;
    }

    fn on_mouse_move(
        &mut self,
        event: &MouseMoveEvent,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        if self.selecting {
            self.select_to(self.index_at(event.position), window, cx);
        }
    }

    fn on_mouse_up(&mut self, _: &MouseUpEvent, _: &mut Window, _: &mut Context<Self>) {
        self.selecting = false;
    }

    fn select_everything(&mut self, window: &Window, cx: &mut Context<Self>) {
        self.move_to(0, window, cx);
        self.select_to(self.content.len(), window, cx);
    }

    fn utf8_offset(&self, utf16: usize) -> usize {
        let mut seen = 0;
        self.content
            .char_indices()
            .find(|(_, ch)| {
                let here = seen >= utf16;
                seen += ch.len_utf16();
                here
            })
            .map_or(self.content.len(), |(index, _)| index)
    }

    fn utf16_offset(&self, utf8: usize) -> usize {
        self.content[..utf8].encode_utf16().count()
    }

    fn to_utf16(&self, range: &Range<usize>) -> Range<usize> {
        self.utf16_offset(range.start)..self.utf16_offset(range.end)
    }

    fn to_utf8(&self, range: &Range<usize>) -> Range<usize> {
        self.utf8_offset(range.start)..self.utf8_offset(range.end)
    }

    /// Replaces `range`, or the composed text, or the selection.
    fn splice(&mut self, range: Option<Range<usize>>, text: &str) -> usize {
        let range = range
            .map(|range| self.to_utf8(&range))
            .or_else(|| self.marked.clone())
            .unwrap_or_else(|| self.selection.clone());
        let mut content = self.content.to_string();
        content.replace_range(range.clone(), text);
        self.content = content.into();
        self.reversed = false;
        range.start
    }
}

impl EntityInputHandler for TextInput {
    fn text_for_range(
        &mut self,
        range: Range<usize>,
        actual: &mut Option<Range<usize>>,
        _: &mut Window,
        _: &mut Context<Self>,
    ) -> Option<String> {
        let range = self.to_utf8(&range);
        *actual = Some(self.to_utf16(&range));
        Some(self.content[range].to_string())
    }

    fn selected_text_range(
        &mut self,
        _: bool,
        _: &mut Window,
        _: &mut Context<Self>,
    ) -> Option<UTF16Selection> {
        Some(UTF16Selection {
            range: self.to_utf16(&self.selection),
            reversed: self.reversed,
        })
    }

    fn set_selected_text_range(
        &mut self,
        range: Range<usize>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.selection = self.to_utf8(&range);
        self.reversed = false;
        window.notify_text_selection_changed(&self.focus);
        cx.notify();
    }

    fn text_length_utf16(&mut self, _: &mut Window, _: &mut Context<Self>) -> Option<usize> {
        Some(self.content.encode_utf16().count())
    }

    fn marked_text_range(&self, _: &mut Window, _: &mut Context<Self>) -> Option<Range<usize>> {
        self.marked.as_ref().map(|range| self.to_utf16(range))
    }

    fn unmark_text(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.marked = None;
        window.notify_text_input_changed(&self.focus);
        cx.notify();
    }

    fn replace_text_in_range(
        &mut self,
        range: Option<Range<usize>>,
        text: &str,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let cursor = self.splice(range, text) + text.len();
        self.selection = cursor..cursor;
        self.marked = None;
        window.notify_text_input_changed(&self.focus);
        cx.emit(TextInputEvent::Changed);
        cx.notify();
    }

    fn replace_and_mark_text_in_range(
        &mut self,
        range: Option<Range<usize>>,
        text: &str,
        selection: Option<Range<usize>>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let start = self.splice(range, text);
        let end = start + text.len();
        self.marked = (!text.is_empty()).then_some(start..end);
        self.selection = selection.map_or(end..end, |selection| {
            let base = self.utf16_offset(start);
            let selected = self.to_utf8(&(base + selection.start..base + selection.end));
            selected.start.min(end)..selected.end.min(end)
        });
        window.notify_text_input_changed(&self.focus);
        cx.emit(TextInputEvent::Changed);
        cx.notify();
    }

    fn bounds_for_range(
        &mut self,
        range: Range<usize>,
        bounds: Bounds<Pixels>,
        _: &mut Window,
        _: &mut Context<Self>,
    ) -> Option<Bounds<Pixels>> {
        let line = self.line.as_ref()?;
        let range = self.to_utf8(&range);
        let x = |index| bounds.left() + line.x_for_index(index) - self.shift;
        Some(Bounds::from_corners(
            point(x(range.start), bounds.top()),
            point(x(range.end), bounds.bottom()),
        ))
    }

    fn selection_bounds_for_range(
        &mut self,
        range: Range<usize>,
        bounds: Bounds<Pixels>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Vec<Bounds<Pixels>> {
        self.bounds_for_range(range, bounds, window, cx)
            .into_iter()
            .collect()
    }

    fn character_index_for_point(
        &mut self,
        point: Point<Pixels>,
        _: &mut Window,
        _: &mut Context<Self>,
    ) -> Option<usize> {
        Some(self.utf16_offset(self.index_at(point)))
    }
}

impl Focusable for TextInput {
    fn focus_handle(&self, _: &App) -> FocusHandle {
        self.focus.clone()
    }
}

impl Render for TextInput {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .id("text-input")
            .role(gpui::Role::TextInput)
            .aria_label(self.label.clone())
            .aria_value(self.content.clone())
            .key_context(CONTEXT)
            .track_focus(&self.focus)
            .cursor(CursorStyle::IBeam)
            .w_full()
            .overflow_hidden()
            .on_action(cx.listener(|this, _: &Backspace, window, cx| {
                this.delete_to(this.before(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &DeleteWord, window, cx| {
                this.delete_to(this.word_before(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &Delete, window, cx| {
                this.delete_to(this.after(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &Left, window, cx| {
                this.step(this.before(this.cursor()), this.selection.start, window, cx);
            }))
            .on_action(cx.listener(|this, _: &Right, window, cx| {
                this.step(this.after(this.cursor()), this.selection.end, window, cx);
            }))
            .on_action(cx.listener(|this, _: &WordLeft, window, cx| {
                this.move_to(this.word_before(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &WordRight, window, cx| {
                this.move_to(this.word_after(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &SelectLeft, window, cx| {
                this.select_to(this.before(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &SelectRight, window, cx| {
                this.select_to(this.after(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &SelectWordLeft, window, cx| {
                this.select_to(this.word_before(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &SelectWordRight, window, cx| {
                this.select_to(this.word_after(this.cursor()), window, cx);
            }))
            .on_action(cx.listener(|this, _: &SelectAll, window, cx| {
                this.select_everything(window, cx);
            }))
            .on_action(cx.listener(|this, _: &Home, window, cx| this.move_to(0, window, cx)))
            .on_action(cx.listener(|this, _: &End, window, cx| {
                this.move_to(this.content.len(), window, cx);
            }))
            .on_action(cx.listener(|this, _: &SelectHome, window, cx| {
                this.select_to(0, window, cx);
            }))
            .on_action(cx.listener(|this, _: &SelectEnd, window, cx| {
                this.select_to(this.content.len(), window, cx);
            }))
            .on_action(cx.listener(Self::paste))
            .on_action(cx.listener(|this, _: &Copy, _, cx| this.copy(cx)))
            .on_action(cx.listener(|this, _: &Cut, window, cx| {
                this.copy(cx);
                if !this.selection.is_empty() {
                    this.replace_text_in_range(None, "", window, cx);
                }
            }))
            .on_action(cx.listener(|_, _: &Submit, _, cx| cx.emit(TextInputEvent::Submitted)))
            .on_mouse_down(MouseButton::Left, cx.listener(Self::on_mouse_down))
            .on_mouse_up(MouseButton::Left, cx.listener(Self::on_mouse_up))
            .on_mouse_up_out(MouseButton::Left, cx.listener(Self::on_mouse_up))
            .on_mouse_move(cx.listener(Self::on_mouse_move))
            .child(TextLine { input: cx.entity() })
    }
}

/// Lays out and paints the text, cursor and selection.
struct TextLine {
    input: Entity<TextInput>,
}

struct Prepaint {
    line: ShapedLine,
    shift: Pixels,
    cursor: PaintQuad,
    selection: Option<PaintQuad>,
}

impl Element for TextLine {
    type RequestLayoutState = ();
    type PrepaintState = Option<Prepaint>;

    fn id(&self) -> Option<gpui::ElementId> {
        None
    }

    fn source_location(&self) -> Option<&'static core::panic::Location<'static>> {
        None
    }

    fn request_layout(
        &mut self,
        _: Option<&GlobalElementId>,
        _: Option<&gpui::InspectorElementId>,
        window: &mut Window,
        cx: &mut App,
    ) -> (LayoutId, ()) {
        let mut style = Style::default();
        style.size.width = relative(1.).into();
        style.size.height = window.line_height().into();
        (window.request_layout(style, [], cx), ())
    }

    fn prepaint(
        &mut self,
        _: Option<&GlobalElementId>,
        _: Option<&gpui::InspectorElementId>,
        bounds: Bounds<Pixels>,
        (): &mut (),
        window: &mut Window,
        cx: &mut App,
    ) -> Self::PrepaintState {
        let input = self.input.read(cx);
        let style = window.text_style();
        let (text, color) = if input.content.is_empty() {
            (input.placeholder.clone(), theme::text_faint().into())
        } else {
            (input.content.clone(), style.color)
        };

        let run = |len, underline| TextRun {
            len,
            font: style.font(),
            color,
            background_color: None,
            underline,
            strikethrough: None,
        };
        let composing = UnderlineStyle {
            color: Some(color),
            thickness: px(1.),
            wavy: false,
        };
        let marked = input.marked.clone().unwrap_or(0..0);
        let runs = [
            run(marked.start, None),
            run(marked.len(), Some(composing)),
            run(text.len() - marked.end, None),
        ]
        .into_iter()
        .filter(|run| run.len > 0)
        .collect::<Vec<_>>();
        let font_size = style.font_size.to_pixels(window.rem_size());
        let line = window
            .text_system()
            .shape_line(text, font_size, &runs, None);

        let cursor = if input.content.is_empty() {
            px(0.)
        } else {
            line.x_for_index(input.cursor())
        };
        let room = bounds.size.width - px(2.);
        let shift = input.shift.min(cursor).max(cursor - room).max(px(0.));
        let x = |offset: Pixels| bounds.left() + offset - shift;
        let selection = (!input.selection.is_empty()).then(|| {
            let start = x(line.x_for_index(input.selection.start));
            let end = x(line.x_for_index(input.selection.end));
            fill(
                Bounds::from_corners(point(start, bounds.top()), point(end, bounds.bottom())),
                theme::tint(theme::accent(), 0.4),
            )
        });
        let cursor = fill(
            Bounds::new(
                point(x(cursor), bounds.top()),
                size(px(1.5), bounds.size.height),
            ),
            theme::accent_text(),
        );
        Some(Prepaint {
            line,
            shift,
            cursor,
            selection,
        })
    }

    fn paint(
        &mut self,
        _: Option<&GlobalElementId>,
        _: Option<&gpui::InspectorElementId>,
        bounds: Bounds<Pixels>,
        (): &mut (),
        prepaint: &mut Self::PrepaintState,
        window: &mut Window,
        cx: &mut App,
    ) {
        let Some(Prepaint {
            line,
            shift,
            cursor,
            selection,
        }) = prepaint.take()
        else {
            return;
        };
        let focus = self.input.read(cx).focus.clone();
        window.handle_input(
            &focus,
            ElementInputHandler::new(bounds, self.input.clone()),
            cx,
        );

        let focused = focus.is_focused(window);
        if let Some(selection) = selection.filter(|_| focused) {
            window.paint_quad(selection);
        }
        let origin = bounds.origin - point(shift, px(0.));
        let height = window.line_height();
        let _ = line.paint(origin, height, gpui::TextAlign::Left, None, window, cx);
        if focused {
            window.paint_quad(cursor);
        }
        self.input.update(cx, |input, _| {
            input.line = Some(line);
            input.bounds = Some(bounds);
            input.shift = shift;
        });
    }
}
