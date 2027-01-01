# สมุดลดน้ำหนัก

บันทึกอาหาร ราคา น้ำ น้ำหนัก ผลเลือด และการออกกำลังกาย พร้อมโค้ชดุ ใช้ออฟไลน์ได้ ข้อมูลอยู่ในเครื่องผู้ใช้เท่านั้น

## เปิดใช้บน GitHub Pages
1. อัปไฟล์ทั้งหมดขึ้น branch `main` (ไม่ต้องอัป `node_modules`)
2. Settings > Pages > Source: Deploy from a branch > `main` และ `/ (root)` > Save
3. รอสักครู่ แล้วเปิด `https://<ชื่อผู้ใช้>.github.io/<ชื่อ repo>/`

## ติดตั้งบน iPhone
1. เปิดลิงก์ใน Safari
2. กดแชร์ > เพิ่มไปยังหน้าจอโฮม
3. เปิดจากไอคอน แล้วค่อยกรอกหรือ Import ข้อมูล เพราะ Safari กับไอคอนเก็บข้อมูลแยกกัน

## สำรองข้อมูลไป Google Drive
ตั้งค่า > สำรองไป Google Drive > เลือก Drive ในหน้าแชร์ (ต้องมีแอป Google Drive ในเครื่อง) ไฟล์ .json ใช้ Import กลับ ไฟล์ .csv เปิดใน Google Sheets

## พัฒนาต่อ
`npm install` แล้ว `npm start` แก้เสร็จรัน `npm test` และ `npm run build` ก่อน commit รายละเอียดอยู่ใน `CLAUDE.md`

ค่าอาหารเป็นค่าประมาณ แอปนี้ไม่แทนคำแนะนำของแพทย์ ฟอนต์ Anuphan ใช้สัญญาอนุญาต OFL (`fonts/LICENSE`)
