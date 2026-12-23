import type { Draft } from "@/modules/studio/drafts";
export const canAlign = false;
export const persist: (draft: Draft) => void = () => {};
export { Save, projectLink } from "./local-save";
