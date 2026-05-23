import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080"
});

// ===== 图书 =====
export const getBooks = () => api.get("/book/list");
export const searchBook = (p) => api.get("/book/search", { params: p });
export const borrowBook = (id) => api.post(`/book/borrow/${id}`);
export const returnBook = (id) => api.post(`/book/return/${id}`);

// ===== 读者 =====
export const getReaders = () => api.get("/reader/list");

// ===== 借阅 =====
export const getBorrowList = () => api.get("/borrow/list");
export const addBorrow = (data) => api.post("/borrow/add", data);