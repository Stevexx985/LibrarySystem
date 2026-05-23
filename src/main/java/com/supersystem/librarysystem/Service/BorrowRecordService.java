package com.supersystem.librarysystem.Service;

import com.supersystem.librarysystem.entity.BorrowRecord;
import com.supersystem.librarysystem.mapper.BookMapper;
import com.supersystem.librarysystem.mapper.BorrowRecordMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class BorrowRecordService {

    @Autowired
    private BorrowRecordMapper borrowRecordMapper;

    @Autowired
    private BookMapper bookMapper;

    // =====================
    // 查询全部借阅记录
    // =====================
    public List<BorrowRecord> findAll() {
        return borrowRecordMapper.findAll();
    }

    // =====================
    // 借书
    // =====================
    public String borrowBook(BorrowRecord record) {

        // 1. 防重复借书
        int count = borrowRecordMapper.checkBorrowed(
                record.getReaderId(),
                record.getBookId()
        );

        if (count > 0) {
            return "❌ 你已经借过这本书且未归还";
        }

        // 2. 扣库存
        int stock = bookMapper.decreaseStock(record.getBookId());
        if (stock == 0) {
            return "❌ 库存不足";
        }

        // 🔥 3. 自动设置借书日期和截止日期
        record.setBorrowDate(LocalDate.now());
        if (record.getDeadline() == null) {
            // 默认借书期限30天
            record.setDeadline(LocalDate.now().plusDays(30));
        }

        // 4. 插入借书记录
        borrowRecordMapper.add(record);

        return "✅ 借书成功";
    }

    // =====================
    // 还书
    // =====================
    public String returnBook(Integer borrowId) {

        // 1. 获取 bookId
        Integer bookId = borrowRecordMapper.getBookId(borrowId);

        if (bookId == null) {
            return "❌ 记录不存在";
        }

        // 2. 更新借阅记录
        borrowRecordMapper.returnBook(borrowId);

        // 3. 归还库存
        bookMapper.increaseStock(bookId);

        // 4. 计算罚款（可选）
        Integer overdue = borrowRecordMapper.getOverdueDays(borrowId);

        if (overdue != null && overdue > 0) {
            return "⚠ 还书成功，但超期 " + overdue + " 天，需缴纳罚款";
        }

        return "✅ 还书成功";
    }

    // =====================
    // 续借
    // =====================
    public String renew(Integer borrowId) {

        int result = borrowRecordMapper.renew(borrowId);

        if (result == 0) {
            return "❌ 续借失败（可能已归还）";
        }

        return "✅ 续借成功";
    }

    // =====================
    // 丢失处理
    // =====================
    public String markLost(Integer borrowId) {

        borrowRecordMapper.markLost(borrowId);

        return "⚠ 已标记丢失，请进行赔偿处理";
    }

    // =====================
    // 损坏处理
    // =====================
    public String markDamage(Integer borrowId) {

        borrowRecordMapper.markDamage(borrowId);

        return "⚠ 已标记损坏，请进行赔偿处理";
    }
}
