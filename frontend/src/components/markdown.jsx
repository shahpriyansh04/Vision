import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders model output as text and never as raw HTML, so a transcript cannot inject code into the page.
const tag = (Tag, className) =>
  function MarkdownTag({ node, ...props }) {
    return <Tag className={className} {...props} />;
  };

const components = {
  h1: tag("h1", "mb-3 text-2xl font-bold text-purple-800 dark:text-purple-300"),
  h2: tag("h2", "mt-5 mb-2 text-xl font-semibold text-purple-700 dark:text-purple-400"),
  h3: tag("h3", "mt-4 mb-1 text-lg font-medium text-purple-600 dark:text-purple-500"),
  p: tag("p", "my-2 first:mt-0 last:mb-0"),
  ul: tag("ul", "my-2 list-disc space-y-1 pl-6"),
  ol: tag("ol", "my-2 list-decimal space-y-1 pl-6"),
  table: tag("table", "my-3 w-full text-sm"),
  th: tag("th", "border px-3 py-1.5 text-left font-semibold dark:border-gray-700"),
  td: tag("td", "border px-3 py-1.5 dark:border-gray-700"),
};

export default function Markdown({ children }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
