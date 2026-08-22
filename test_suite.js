const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}`;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const reqOptions = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

let passed = 0;
let failed = 0;

function assert(condition, name) {
  if (condition) {
    console.log(`  ✅ PASS: ${name}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${name}`);
    failed++;
  }
}

async function runTests() {
  console.log('\n==================================================');
  console.log('  🧪 Running Dayflow HRMS Comprehensive Test Suite');
  console.log('==================================================\n');

  try {
    // 1. Health Check
    console.log('[Test Group 1: System Health]');
    const health = await request('/api/health');
    assert(health.status === 200 && health.data.status === 'healthy', 'Health Check Endpoint (/api/health)');

    // 2. Authentication & Authorization
    console.log('\n[Test Group 2: Authentication & Role Authorization]');
    
    // Login HR Admin
    const hrLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'hr@dayflow.com', password: 'Admin@123' }
    });
    assert(hrLogin.status === 200 && hrLogin.data.token && hrLogin.data.user.role === 'HR', 'HR Admin Login (hr@dayflow.com)');
    const hrToken = hrLogin.data.token;

    // Login Employee 1
    const empLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'alex.morgan@dayflow.com', password: 'Employee@123' }
    });
    assert(empLogin.status === 200 && empLogin.data.token && empLogin.data.user.role === 'Employee', 'Employee Login (alex.morgan@dayflow.com)');
    const empToken = empLogin.data.token;

    // Login Invalid Credentials
    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'hr@dayflow.com', password: 'WrongPassword123' }
    });
    assert(badLogin.status === 401 && badLogin.data.success === false, 'Invalid Credentials Rejection (401)');

    // Get Current User (/api/auth/me)
    const meRes = await request('/api/auth/me', {
      headers: { 'Authorization': `Bearer ${empToken}` }
    });
    assert(meRes.status === 200 && meRes.data.user.employee_id === 'EMP001', 'Get Authenticated User (/api/auth/me)');

    // User Registration & Duplicate Prevention
    const signupEmp = await request('/api/auth/signup', {
      method: 'POST',
      body: {
        employee_id: 'EMP999',
        email: 'test.staff@dayflow.com',
        password: 'Password@123',
        full_name: 'Test Staff Member',
        role: 'Employee',
        department: 'Engineering',
        designation: 'QA Automation Engineer'
      }
    });
    assert(signupEmp.status === 201 && signupEmp.data.user.employee_id === 'EMP999', 'New Staff Registration (/api/auth/signup)');

    const dupSignup = await request('/api/auth/signup', {
      method: 'POST',
      body: {
        employee_id: 'EMP999',
        email: 'test.staff@dayflow.com',
        password: 'Password@123',
        full_name: 'Test Staff Duplicate'
      }
    });
    assert(dupSignup.status === 400 && dupSignup.data.success === false, 'Duplicate Employee ID Prevention (400)');

    // 3. Employee Profile Management & Access Control
    console.log('\n[Test Group 3: Employee Profile Management & Access Control]');
    
    // Employee accessing own record
    const empSelf = await request('/api/employees/EMP001', {
      headers: { 'Authorization': `Bearer ${empToken}` }
    });
    assert(empSelf.status === 200 && empSelf.data.data.employee_id === 'EMP001', 'Employee Viewing Own Profile (200)');

    // Employee attempting to view another employee (Should be 403 Forbidden)
    const empOther = await request('/api/employees/EMP002', {
      headers: { 'Authorization': `Bearer ${empToken}` }
    });
    assert(empOther.status === 403, 'Employee Restricted from Viewing Other Employees (403 Forbidden)');

    // HR viewing any employee record
    const hrViewEmp = await request('/api/employees/EMP002', {
      headers: { 'Authorization': `Bearer ${hrToken}` }
    });
    assert(hrViewEmp.status === 200 && hrViewEmp.data.data.employee_id === 'EMP002', 'HR Admin Viewing Any Employee Profile (200)');

    // Employee editing own phone/address
    const empUpdate = await request('/api/employees/EMP001', {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${empToken}` },
      body: { phone: '+1 (555) 999-8877', address: '999 Updated Lane, CA' }
    });
    assert(empUpdate.status === 200 && empUpdate.data.data.phone === '+1 (555) 999-8877', 'Employee Updating Own Contact Info (PUT /api/employees/:id)');

    // 4. Attendance Management
    console.log('\n[Test Group 4: Attendance Tracking & Clock-in/out]');
    
    // Check-in
    const checkin = await request('/api/attendance/checkin', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${empToken}` },
      body: { notes: 'Automated Test Check-in' }
    });
    assert(checkin.status === 201 || (checkin.status === 400 && checkin.data.message.includes('Already checked in')), 'Employee Check-in (/api/attendance/checkin)');

    // Check-out
    const checkout = await request('/api/attendance/checkout', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${empToken}` },
      body: { notes: 'Automated Test Check-out' }
    });
    assert(checkout.status === 200 || (checkout.status === 400 && checkout.data.message.includes('Already checked out')), 'Employee Check-out (/api/attendance/checkout)');

    // Fetch My Attendance
    const myAtt = await request('/api/attendance/my-attendance', {
      headers: { 'Authorization': `Bearer ${empToken}` }
    });
    assert(myAtt.status === 200 && Array.isArray(myAtt.data.data), 'Employee Attendance History (/api/attendance/my-attendance)');

    // HR View All Attendance
    const allAtt = await request('/api/attendance', {
      headers: { 'Authorization': `Bearer ${hrToken}` }
    });
    assert(allAtt.status === 200 && allAtt.data.summary !== undefined, 'HR All Attendance Logs & KPI Summary (/api/attendance)');

    // 5. Leave & Time-Off Management
    console.log('\n[Test Group 5: Leave Management & Approval Workflows]');

    // Employee Apply Leave
    const applyLeave = await request('/api/leaves', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${empToken}` },
      body: {
        leave_type: 'Paid Leave',
        start_date: '2026-09-10',
        end_date: '2026-09-12',
        remarks: 'Automated Test Vacation'
      }
    });
    assert(applyLeave.status === 201 && applyLeave.data.data.total_days === 3 && applyLeave.data.data.status === 'Pending', 'Apply for Leave with Day Computation (/api/leaves)');
    const createdLeaveId = applyLeave.data.data.id;

    // Employee View My Leaves & Balances
    const myLeaves = await request('/api/leaves/my-leaves', {
      headers: { 'Authorization': `Bearer ${empToken}` }
    });
    assert(myLeaves.status === 200 && myLeaves.data.balances.paid_leave_total === 18, 'Leave Balances Calculation (/api/leaves/my-leaves)');

    // HR View All Leaves
    const allLeaves = await request('/api/leaves', {
      headers: { 'Authorization': `Bearer ${hrToken}` }
    });
    assert(allLeaves.status === 200 && allLeaves.data.summary.total_requests > 0, 'HR View All Leave Requests (/api/leaves)');

    // HR Approve Leave
    const approveLeave = await request(`/api/leaves/${createdLeaveId}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${hrToken}` },
      body: {
        status: 'Approved',
        hr_comment: 'Approved during automated test execution.'
      }
    });
    assert(approveLeave.status === 200 && approveLeave.data.data.status === 'Approved', 'HR Leave Approval with Comments (/api/leaves/:id)');

    // 6. Payroll & Salary Management
    console.log('\n[Test Group 6: Payroll & Salary Management]');

    // Employee View My Payroll (Read-Only)
    const myPay = await request('/api/payroll/my-payroll', {
      headers: { 'Authorization': `Bearer ${empToken}` }
    });
    assert(myPay.status === 200 && myPay.data.salary_structure !== undefined, 'Employee Read-Only Payroll View (/api/payroll/my-payroll)');

    // HR View All Payroll
    const allPay = await request('/api/payroll', {
      headers: { 'Authorization': `Bearer ${hrToken}` }
    });
    assert(allPay.status === 200 && allPay.data.salary_structures.length > 0, 'HR View All Salary Structures & Outflow (/api/payroll)');

    // HR Update Salary Structure
    const updateSalary = await request('/api/payroll/EMP001', {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${hrToken}` },
      body: {
        basic_salary: 6000,
        hra: 1800,
        allowances: 900,
        medical_allowance: 400,
        pf_deduction: 720,
        tax_deduction: 1100,
        other_deductions: 80,
        effective_date: '2026-08-01'
      }
    });
    const expectedNet = (6000 + 1800 + 900 + 400) - (720 + 1100 + 80); // 7200
    assert(updateSalary.status === 200 && updateSalary.data.data.net_salary === expectedNet, `HR Salary Structure Update & Net Calculation ($${expectedNet})`);

    // HR Generate Payroll Run
    const genPay = await request('/api/payroll/generate', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${hrToken}` },
      body: {
        month: 'August',
        year: 2026
      }
    });
    assert(genPay.status === 200 && genPay.data.success === true, 'HR Generate Monthly Payroll Disbursal (/api/payroll/generate)');

    console.log('\n==================================================');
    console.log(`  🎉 Test Suite Finished: ${passed} PASSED, ${failed} FAILED`);
    console.log('==================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test Suite Fatal Error:', err);
    process.exit(1);
  }
}

// Start local server if not running or run directly
runTests();