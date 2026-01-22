
/**
 * FoodGo - Backend Script for Student Project (ปวช. ช่างคอมพิวเตอร์)
 * ระบบบันทึกข้อมูลการสั่งอาหารลง Google Sheets
 */

function doPost(e) {
  try {
    // 1. เปิด Spreadsheet และเลือก Sheet แผ่นแรก
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0];
    
    // 2. รับข้อมูล JSON จากหน้าเว็บ
    var data = JSON.parse(e.postData.contents);
    
    // 3. ตรวจสอบว่ามีหัวตารางหรือยัง (ถ้ายังไม่มีให้สร้าง)
    if (sheet.getLastRow() == 0) {
      sheet.appendRow([
        "วันที่/เวลา", 
        "เลขคิว", 
        "ชื่อ-นามสกุล", 
        "แผนก", 
        "ระดับชั้น", 
        "ร้านค้า", 
        "รายการอาหาร", 
        "ราคา", 
        "วิธีชำระเงิน", 
        "สถานะ"
      ]);
      
      // ตกแต่งหัวตารางเล็กน้อย
      sheet.getRange("A1:J1").setFontWeight("bold").setBackground("#f3f4f6");
    }
    
    // 4. บันทึกข้อมูลออเดอร์ใหม่ลงในแถวถัดไป
    sheet.appendRow([
      new Date(),           // วันที่/เวลาปัจจุบัน
      data.queueNumber,     // เลขคิว (เช่น Q-001)
      data.studentName,     // ชื่อผู้สั่ง
      data.department,      // แผนก
      data.level,           // ระดับชั้น
      data.shopName,        // ชื่อร้าน
      data.itemName,        // รายการอาหาร
      data.price,           // ราคา
      data.paymentMethod,   // วิธีชำระเงิน (เงินสด/โอน)
      data.status           // สถานะออเดอร์ (pending)
    ]);
    
    // 5. ส่งผลลัพธ์กลับไปยังหน้าเว็บ
    return ContentService.createTextOutput(JSON.stringify({
      "result": "success",
      "row": sheet.getLastRow(),
      "queue": data.queueNumber
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // กรณีเกิดข้อผิดพลาด
    return ContentService.createTextOutput(JSON.stringify({
      "result": "error",
      "message": error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * ฟังก์ชันสำหรับทดสอบการเข้าถึง URL ผ่าน Browser
 */
function doGet(e) {
  return ContentService.createTextOutput("FoodGo API Status: Online and Ready! 🚀 (Developed by Computer Student Project)");
}
