import {cn} from '#lib/utils.ts';
import {marked} from "marked";
import {ReactElement} from "react";

interface MarkdownProps {
    content: string
}

export function Markdown(props: MarkdownProps): ReactElement {
    return (
        <div
            className={cn('prose dark:prose-invert prose-stone')}
            dangerouslySetInnerHTML={{
                __html: marked.parse(props.content),
            }}
        />
    )
}
