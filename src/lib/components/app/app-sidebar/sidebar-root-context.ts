import { getContext, setContext } from 'svelte';

const key = Symbol('sidebar-root');
type SidebarRootContext = { readonly railTarget: HTMLDivElement | null };
export function provideSidebarRoot(context: SidebarRootContext) {
	return setContext(key, context);
}
export function useSidebarRoot() {
	return getContext<SidebarRootContext>(key);
}
