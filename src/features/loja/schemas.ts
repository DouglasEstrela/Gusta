import * as z from "zod";

export const shopItemIdSchema = z.uuid();
export const shopCategorySchema = z.enum(["avatar", "moldura", "titulo"]);
