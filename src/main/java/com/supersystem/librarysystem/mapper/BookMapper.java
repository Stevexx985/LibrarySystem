package com.supersystem.librarysystem.mapper;

import com.supersystem.librarysystem.entity.Book;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface BookMapper {

    @Select("select * from book")
    List<Book> findAll();

    // =====================
    // 添加图书  🔥 加上 book_no
    // =====================
    @Insert("""
        INSERT INTO book(book_no, book_name, author, category, stock, keywords, remark)
        VALUES(#{bookNo}, #{bookName}, #{author}, #{category}, #{stock}, #{keywords}, #{remark})
    """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int addBook(Book book);

    // =====================
    // 更新图书
    // =====================
    @Update("""
        UPDATE book
        SET book_name = #{bookName},
            author = #{author},
            category = #{category},
            stock = #{stock},
            keywords = #{keywords},
            remark = #{remark}
        WHERE id = #{id}
    """)
    int updateBook(Book book);

    @Delete("delete from book where id=#{id}")
    int deleteById(Integer id);

    @Update("""
        update book
        set stock = stock - 1
        where id = #{bookId} and stock > 0
    """)
    int decreaseStock(Integer bookId);

    @Update("""
        update book
        set stock = stock + 1
        where id = #{bookId}
    """)
    int increaseStock(Integer bookId);

    // ===== 搜索 =====
    @Select("select * from book where book_name like concat('%', #{bookName}, '%')")
    List<Book> searchByName(String bookName);

    @Select("select * from book where author like concat('%', #{author}, '%')")
    List<Book> searchByAuthor(String author);

    @Select("select * from book where category = #{category}")
    List<Book> searchByCategory(String category);
}
