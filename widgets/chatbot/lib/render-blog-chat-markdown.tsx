import { Fragment, type ReactNode } from 'react'
import type { Nodes } from 'mdast'
import { unified } from 'unified'
import remarkParse from 'remark-parse'

const markdownParser = unified().use(remarkParse)

function renderMarkdownNode(node: Nodes, key: number): ReactNode {
  const children =
    'children' in node
      ? node.children.map((child, index) => renderMarkdownNode(child, index))
      : null

  switch (node.type) {
    case 'text': {
      return node.value
    }
    case 'paragraph': {
      return <p key={key}>{children}</p>
    }
    case 'strong': {
      return <strong key={key}>{children}</strong>
    }
    case 'emphasis': {
      return <em key={key}>{children}</em>
    }
    case 'inlineCode': {
      return <code key={key}>{node.value}</code>
    }
    case 'list': {
      return node.ordered ? (
        <ol key={key} start={node.start ?? undefined}>
          {children}
        </ol>
      ) : (
        <ul key={key}>{children}</ul>
      )
    }
    case 'listItem': {
      return <li key={key}>{children}</li>
    }
    case 'break': {
      return <br key={key} />
    }
    case 'code': {
      return (
        <pre key={key}>
          <code>{node.value}</code>
        </pre>
      )
    }
    case 'blockquote': {
      return <blockquote key={key}>{children}</blockquote>
    }
    case 'heading': {
      return (
        <p key={key}>
          <strong>{children}</strong>
        </p>
      )
    }
    case 'html': {
      return null
    }
    default: {
      return children ? <Fragment key={key}>{children}</Fragment> : null
    }
  }
}

export function renderBlogChatMarkdown(content: string): ReactNode {
  return markdownParser
    .parse(content)
    .children.map((node, index) => renderMarkdownNode(node, index))
}
