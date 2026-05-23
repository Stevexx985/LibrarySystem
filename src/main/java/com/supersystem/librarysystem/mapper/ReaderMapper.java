package com.supersystem.librarysystem.mapper;

import com.supersystem.librarysystem.entity.Reader;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface ReaderMapper {

    // =====================
    // 查询全部
    // =====================
    @Select("select * from reader")
    List<Reader> findAll();

    // =====================
    // 根据ID查询
    // =====================
    @Select("select * from reader where id = #{id}")
    Reader findById(Integer id);

    // =====================
    // 按编号查询
    // =====================
    @Select("select * from reader where reader_no like concat('%', #{readerNo}, '%')")
    List<Reader> searchByNo(String readerNo);

    // =====================
    // 按姓名查询
    // =====================
    @Select("select * from reader where reader_name like concat('%', #{readerName}, '%')")
    List<Reader> searchByName(String readerName);

    // =====================
    // 按类型查询
    // =====================
    @Select("select * from reader where reader_type = #{readerType}")
    List<Reader> searchByType(String readerType);

    // =====================
    // 新增读者
    // =====================
    @Insert("""
        insert into reader
        (reader_no, reader_name, gender, reader_type, max_borrow_num, borrow_days, phone, remark)
        values
        (#{readerNo}, #{readerName}, #{gender}, #{readerType}, #{maxBorrowNum}, #{borrowDays}, #{phone}, #{remark})
    """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int add(Reader reader);

    // =====================
    // 修改读者
    // =====================
    @Update("""
        update reader
        set reader_no=#{readerNo},
            reader_name=#{readerName},
            gender=#{gender},
            reader_type=#{readerType},
            max_borrow_num=#{maxBorrowNum},
            borrow_days=#{borrowDays},
            phone=#{phone},
            remark=#{remark}
        where id=#{id}
    """)
    int update(Reader reader);

    // =====================
    // 删除读者
    // =====================
    @Delete("delete from reader where id = #{id}")
    int deleteById(Integer id);
}
