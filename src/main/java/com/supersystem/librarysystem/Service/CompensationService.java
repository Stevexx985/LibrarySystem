package com.supersystem.librarysystem.Service;

import com.supersystem.librarysystem.mapper.BorrowRecordMapper;
import com.supersystem.librarysystem.mapper.CompensationMapper;
import com.supersystem.librarysystem.entity.Compensation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CompensationService {

    @Autowired
    private CompensationMapper compensationMapper;

    @Autowired
    private BorrowRecordMapper borrowRecordMapper;

    // =====================
    // 自动生成赔偿记录
    // =====================
    public String generateCompensation(Integer borrowId, String type) {

        Integer overdueDays = borrowRecordMapper.getOverdueDays(borrowId);

        double amount = 0;
        String desc = "";

        switch (type) {

            case "OVERDUE":
                amount = overdueDays * 1.0; // 每天1元
                desc = "超期 " + overdueDays + " 天";
                break;

            case "LOST":
                amount = 50;
                desc = "图书丢失";
                break;

            case "DAMAGE":
                amount = 20;
                desc = "图书损坏";
                break;
        }

        Compensation c = new Compensation();
        c.setBorrowId(borrowId);
        c.setCompensationType(type);
        c.setAmount(amount);
        c.setDescription(desc);

        compensationMapper.add(c);

        return "赔偿记录已生成：" + desc + " 金额：" + amount;
    }
}