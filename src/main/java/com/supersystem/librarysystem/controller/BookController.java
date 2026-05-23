package com.supersystem.librarysystem.controller;

import com.supersystem.librarysystem.entity.Book;
import com.supersystem.librarysystem.Service.BookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin
@RestController
@RequestMapping("/api/books")  // 🔥 改为复数，匹配前端 /books
public class BookController {

    @Autowired
    private BookService bookService;

    // =====================
    // 查询全部书籍 + 多条件查询
    // GET /books?bookName=&author=&category=
    // =====================
    @GetMapping
    public Map<String, Object> list(
            @RequestParam(required = false) String bookName,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {

        List<Book> list;
        if (bookName != null || author != null || category != null) {
            list = bookService.search(bookName, author, category);
        } else {
            list = bookService.findAll();
        }

        // 包装成前端需要的格式
        Map<String, Object> data = new HashMap<>();
        data.put("list", list);
        data.put("total", list.size());
        data.put("page", page);
        data.put("pageSize", pageSize);

        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("data", data);
        result.put("message", "查询成功");
        return result;
    }

    // =====================
    // 添加图书  🔥 新增
    // POST /books
    // =====================
    @PostMapping
    public Map<String, Object> add(@RequestBody Book book) {
        String msg = bookService.addBook(book);
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", msg);
        return result;
    }

    // =====================
    // 更新图书  🔥 新增
    // PUT /books
    // =====================
    @PutMapping
    public Map<String, Object> update(@RequestBody Book book) {
        String msg = bookService.updateBook(book);
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", msg);
        return result;
    }

    // =====================
    // 删除书籍
    // DELETE /books/{id}
    // =====================
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Integer id) {
        String msg = bookService.deleteById(id);
        Map<String, Object> result = new HashMap<>();
        result.put("code", 200);
        result.put("message", msg);
        return result;
    }

    // =====================
    // 借书（扣库存）
    // =====================
    @PostMapping("/borrow/{bookId}")
    public String borrow(@PathVariable Integer bookId) {
        return bookService.borrowBook(bookId);
    }

    // =====================
    // 还书（加库存）
    // =====================
    @PostMapping("/return/{bookId}")
    public String returnBook(@PathVariable Integer bookId) {
        return bookService.returnBook(bookId);
    }

    // =====================
    // 多条件查询（保留，也新加的组合查询在上面 GetMapping 里）
    // GET /books/search?bookName=&author=&category=
    // =====================
    @GetMapping("/search")
    public List<Book> search(
            @RequestParam(required = false) String bookName,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String category
    ) {
        return bookService.search(bookName, author, category);
    }
}
