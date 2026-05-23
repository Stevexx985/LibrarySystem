package com.supersystem.librarysystem.mapper;

import com.supersystem.librarysystem.entity.BorrowRecord;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface BorrowRecordMapper {

    // =====================
    // 查询全部
    // =====================
    @Select("select * from borrow_record")
    List<BorrowRecord> findAll();

    // =====================
    // 防重复借书
    // =====================
    @Select("""
        select count(*)
        from borrow_record
        where reader_id = #{readerId}
          and book_id = #{bookId}
          and status = '未归还'
    """)
    int checkBorrowed(Integer readerId, Integer bookId);

    // =====================
    // 获取 book_id
    // =====================
    @Select("""
        select book_id
        from borrow_record
        where id = #{borrowId}
    """)
    Integer getBookId(Integer borrowId);

    // =====================
    // 还书
    // =====================
    @Update("""
        update borrow_record
        set status='已归还',
            return_date=CURRENT_TIMESTAMP
        where id=#{borrowId}
    """)
    int returnBook(Integer borrowId);

    // =====================
    // 续借
    // =====================
    @Update("""
        update borrow_record
        set deadline = date_add(deadline, interval 15 day),
            renew_count = renew_count + 1
        where id=#{borrowId}
          and status='未归还'
    """)
    int renew(Integer borrowId);

    // =====================
    // 丢失
    // =====================
    @Update("""
        update borrow_record
        set status='丢失'
        where id=#{borrowId}
    """)
    int markLost(Integer borrowId);

    // =====================
    // 损坏
    // =====================
    @Update("""
        update borrow_record
        set status='损坏'
        where id=#{borrowId}
    """)
    int markDamage(Integer borrowId);

    // =====================
    // 计算超期天数
    // =====================
    @Select("""
    select 
        case 
            when datediff(now(), deadline) > 0 
            then datediff(now(), deadline)
            else 0
        end
    from borrow_record
    where id = #{borrowId}
""")
    Integer getOverdueDays(Integer borrowId);
    @Insert("""
    insert into borrow_record
    (book_id, reader_id, borrow_date, deadline, status, renew_count, remark)
    values
    (#{bookId}, #{readerId}, #{borrowDate}, #{deadline}, '未归还', 0, #{remark})
""")
    int add(BorrowRecord borrowRecord);
}