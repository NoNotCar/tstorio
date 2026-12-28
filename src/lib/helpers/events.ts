export const preventDefault =
  <E extends Event = Event>(handler: (e: E) => void) =>
  (e: E) => {
    e.preventDefault();
    handler(e);
  };
