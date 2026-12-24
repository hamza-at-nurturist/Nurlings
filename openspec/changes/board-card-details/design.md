# Design

- **The picture comes from the file count query.** That query already visits every file of every listed
  ticket, so it also returns the newest image. The number of queries stays fixed.
- **Same files as the ticket window.** The picture is chosen from the files the ticket lists, with the
  same image types, so a card never shows something the ticket does not.
- **Loaded when near.** A card downloads its picture once it scrolls near, as the ticket window's
  thumbnails do, into a box of fixed height, so cards do not jump.
- **Priority is a word as well as a colour.** High and Urgent differ by more than colour.
- **Reused parts.** The To do field is the panel's `AddTask`; tints come from the stage colours.
