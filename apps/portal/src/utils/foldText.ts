/** Bỏ dấu và chữ hoa để tìm kiếm tiếng Việt gõ không dấu. */
export const foldText = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
