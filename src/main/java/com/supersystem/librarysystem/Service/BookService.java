package com.supersystem.librarysystem.Service;

import com.supersystem.librarysystem.entity.Book;
import com.supersystem.librarysystem.mapper.BookMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookService {

    @Autowired
    private BookMapper bookMapper;

    // =====================
    // 查询全部
    // =====================
    public List<Book> findAll() {
        return bookMapper.findAll();
    }

    // =====================
    // 添加图书
    // =====================
    public String addBook(Book book) {
        // 🔥 自动生成唯一 book_no
        if (book.getBookNo() == null || book.getBookNo().isEmpty()) {
            book.setBookNo("BK-" + System.currentTimeMillis());
        }

        int result = bookMapper.addBook(book);
        if (result > 0) {
            return "添加成功";
        }
        return "添加失败";
    }

    // =====================
    // 更新图书
    // =====================
    public String updateBook(Book book) {
        int result = bookMapper.updateBook(book);
        if (result > 0) {
            return "更新成功";
        }
        return "更新失败（可能不存在）";
    }

    // =====================
    // 删除书籍
    // =====================
    public String deleteById(Integer id) {
        int result = bookMapper.deleteById(id);
        if (result > 0) {
            return "删除成功";
        }
        return "删除失败（可能不存在）";
    }

    // =====================
    // 借书扣库存
    // =====================
    public String borrowBook(Integer bookId) {
        int result = bookMapper.decreaseStock(bookId);
        if (result == 0) {
            return "库存不足或书籍不存在";
        }
        return "扣库存成功";
    }

    // =====================
    // 还书加库存
    // =====================
    public String returnBook(Integer bookId) {
        int result = bookMapper.increaseStock(bookId);
        if (result == 0) {
            return "还书失败";
        }
        return "还书成功";
    }

    // =====================
    // 多条件查询
    // =====================
    public List<Book> search(String bookName, String author, String category) {
        if (bookName != null && !bookName.isEmpty()) {
            return bookMapper.searchByName(bookName);
        }
        if (author != null && !author.isEmpty()) {
            return bookMapper.searchByAuthor(author);
        }
        if (category != null && !category.isEmpty()) {
            return bookMapper.searchByCategory(category);
        }
        return bookMapper.findAll();
    }
}
