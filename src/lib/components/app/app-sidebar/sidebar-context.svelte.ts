import { getContext, setContext } from 'svelte';
import { MediaQuery } from 'svelte/reactivity';

const key = Symbol('app-sidebar');

export class SidebarState {
	#mobile = new MediaQuery('(max-width: 767px)');
	openMobile = $state(false);
	container = $state<HTMLDivElement | null>(null);
	trigger: HTMLElement | null = null;
	get isMobile() {
		return this.#mobile.current;
	}
	get open() {
		return this.getOpen();
	}
	get state() {
		return this.open ? 'expanded' : 'collapsed';
	}
	constructor(
		private getOpen: () => boolean,
		public setOpen: (open: boolean) => void,
		public id: string
	) {}
	setOpenMobile = (open: boolean) => {
		this.openMobile = open;
	};
	toggle = () => {
		if (this.isMobile) this.setOpenMobile(!this.openMobile);
		else this.setOpen(!this.open);
	};
}

export function provideSidebar(state: SidebarState) {
	return setContext(key, state);
}
export function useSidebar(): SidebarState {
	const state = getContext<SidebarState | undefined>(key);
	if (!state) throw new Error('Sidebar components must be inside AppSidebar.Provider.');
	return state;
}
