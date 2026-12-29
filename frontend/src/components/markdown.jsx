import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders model output as text and never as raw HTML, so a transcript cannot inject code into the page.
const tag = (Tag, className) =>
  function MarkdownTag({ node, ...props }) {
    return <Tag className={className} {...props} />;
  };

const components = {
  h1: tag("h1", "mb-2 font-display text-[1.75em] leading-tight font-normal text-balance"),
  h2: tag("h2", "mt-8 mb-2 font-display text-[1.4em] leading-snug font-normal text-balance first:mt-0"),
  h3: tag("h3", "mt-6 mb-1 text-[1.05em] font-semibold first:mt-0"),
  p: tag("p", "my-3 text-pretty first:mt-0 last:mb-0"),
  ul: tag("ul", "my-3 list-disc space-y-1.5 pl-5 marker:text-muted-foreground"),
  ol: tag("ol", "my-3 list-decimal space-y-1.5 pl-6 marker:text-muted-foreground"),
  strong: tag("strong", "font-semibold"),
  a: tag("a", "underline decoration-input underline-offset-4 hover:decoration-foreground"),
  code: tag("code", "bg-muted px-1 py-0.5 text-[0.9em]"),
  pre: tag("pre", "my-3 overflow-x-auto border-y py-3 text-[0.95em]"),
  blockquote: tag("blockquote", "my-3 pl-5 text-muted-foreground"),
  hr: tag("hr", "my-6"),
  table: function MarkdownTable({ node, ...props }) {
    return (
      <div className="my-4 overflow-x-auto">
        <table className="w-full text-[0.95em]" {...props} />
      </div>
    );
  },
  th: tag("th", "border-b border-foreground py-2 pr-4 text-left align-bottom font-semibold"),
  td: tag("td", "border-b py-2 pr-4 align-top"),
};

export default function Markdown({ children }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
