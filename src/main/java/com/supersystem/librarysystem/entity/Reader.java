package com.supersystem.librarysystem.entity;

public class Reader {
    private Integer id;
    private String readerNo;       // 读者编号
    private String readerName;     // 读者姓名
    private String gender;         // 性别
    private String readerType;     // 读者类型
    private Integer maxBorrowNum;  // 最大可借数量
    private Integer borrowDays;    // 借书期限(天)
    private String phone;          // 手机号
    private String remark;         // 备注

    // ===== Getter / Setter =====
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getReaderNo() { return readerNo; }
    public void setReaderNo(String readerNo) { this.readerNo = readerNo; }

    public String getReaderName() { return readerName; }
    public void setReaderName(String readerName) { this.readerName = readerName; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getReaderType() { return readerType; }
    public void setReaderType(String readerType) { this.readerType = readerType; }

    public Integer getMaxBorrowNum() { return maxBorrowNum; }
    public void setMaxBorrowNum(Integer maxBorrowNum) { this.maxBorrowNum = maxBorrowNum; }

    public Integer getBorrowDays() { return borrowDays; }
    public void setBorrowDays(Integer borrowDays) { this.borrowDays = borrowDays; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }

    @Override
    public String toString() {
        return "Reader{id=" + id + ", readerName='" + readerName + "', readerNo='" + readerNo + "'}";
    }
}
