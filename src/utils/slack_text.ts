/** Decodes Slack's own escapes (`&lt;`, `&gt;`, `&amp;`) once, into the text Slack shows. */
export const decodeSlackText = (text: string) =>
  text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
