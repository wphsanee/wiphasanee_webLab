// ===== 1) ตั้งค่าการเชื่อมต่อ Supabase =====
// นำค่าจาก Supabase (ปุ่ม Connect) มาใส่แทนค่าตัวอย่าง
const SUPABASE_URL = 'https://xxxxxxxxxxxx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xxxxxxxxxxxxxxxx';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ===== 2) อ้างอิงองค์ประกอบในหน้าเว็บ =====
const form         = document.getElementById('message-form');
const nameInput    = document.getElementById('name');
const messageInput = document.getElementById('message');
const submitBtn    = document.getElementById('submit-btn');
const statusText   = document.getElementById('status');
const list         = document.getElementById('message-list');

// แสดงข้อความแจ้งเตือนในรายการ (เช่น "ยังไม่มีข้อความ")
function showNotice(text) {
  list.innerHTML = '';
  const li = document.createElement('li');
  li.className = 'notice';
  li.textContent = text;
  list.append(li);
}

// ===== 3) อ่านข้อความจากฐานข้อมูล (READ) =====
async function loadMessages() {
  const { data, error } = await db
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    showNotice('โหลดข้อมูลไม่สำเร็จ: ' + error.message);
    return;
  }
  if (data.length === 0) {
    showNotice('ยังไม่มีข้อความ มาเป็นคนแรกกันเถอะ!');
    return;
  }

  list.innerHTML = '';
  for (const row of data) {
    const li   = document.createElement('li');
    const who  = document.createElement('strong');
    const time = document.createElement('time');
    const text = document.createElement('p');

    who.textContent  = row.name;
    time.textContent = new Date(row.created_at).toLocaleString('th-TH');
    text.textContent = row.message;

    li.append(who, time, text);
    list.append(li);
  }
}

// ===== 4) เพิ่มข้อความลงฐานข้อมูล (CREATE) =====
async function addMessage(event) {
  event.preventDefault();   // ไม่ให้หน้าเว็บรีโหลดเอง

  const name    = nameInput.value.trim();
  const message = messageInput.value.trim();
  if (!name || !message) {
    statusText.textContent = 'กรุณากรอกชื่อและข้อความ';
    return;
  }

  submitBtn.disabled = true;
  statusText.textContent = 'กำลังบันทึก...';

  const { error } = await db
    .from('messages')
    .insert({ name: name, message: message });

  submitBtn.disabled = false;

  if (error) {
    console.error(error);
    statusText.textContent = 'บันทึกไม่สำเร็จ: ' + error.message;
    return;
  }

  statusText.textContent = 'บันทึกเรียบร้อย ขอบคุณที่ฝากข้อความ!';
  form.reset();
  loadMessages();
}

// ===== 5) เริ่มทำงานเมื่อเปิดหน้าเว็บ =====
form.addEventListener('submit', addMessage);
loadMessages();