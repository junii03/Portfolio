import { ArrowUpRight } from './Icons';

export default function More({ href, children }) {
    const external = href.startsWith('http');
    return (
        <a className="more" href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
            {children}{external && <ArrowUpRight className="icon" />}
        </a>
    );
}
