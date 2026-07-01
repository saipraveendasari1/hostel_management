/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, Room, Bed, FeeRecord, LeaveRequest, WeeklyMenu, MessAttendance, HostelSettings, AdminProfile } from '../types';

// Deterministic seed helper to make names consistent but randomized
function createRandom(seed: number) {
  return function() {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };
}

const firstNames = [
  "Liam", "Noah", "Oliver", "Elijah", "James", "William", "Benjamin", "Lucas", "Henry", "Alexander",
  "Mason", "Michael", "Ethan", "Daniel", "Jacob", "Logan", "Jackson", "Levi", "Sebastian", "Mateo",
  "Olivia", "Emma", "Charlotte", "Amelia", "Sophia", "Isabella", "Ava", "Mia", "Evelyn", "Harper",
  "Luna", "Camila", "Gianna", "Elizabeth", "Eleanor", "Ella", "Abigail", "Sofia", "Avery", "Scarlett",
  "Rahul", "Amit", "Priya", "Ananya", "Raj", "Vikram", "Siddharth", "Neha", "Rohan", "Karan",
  "Sonia", "Arjun", "Aditya", "Riya", "Pooja", "Aarav", "Kabir", "Meera", "Diya", "Aisha"
];

const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
  "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
  "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
  "Sharma", "Verma", "Gupta", "Patel", "Reddy", "Mehta", "Singh", "Joshi", "Rao", "Nair"
];

const colleges = [
  "Stanford University", "MIT", "UC Berkeley", "Harvard University", "San Jose State University",
  "Google Inc.", "Microsoft", "Meta Platforms", "Amazon", "Apple Inc.", "University of San Francisco",
  "Stanford Medical", "Intel Corporation", "Netflix", "Salesforce"
];

const cities = ["San Francisco", "San Jose", "Palo Alto", "Berkeley", "Sunnyvale", "Santa Clara", "Oakland", "Los Angeles", "Seattle", "Austin"];
const states = ["California", "California", "California", "California", "California", "California", "California", "Washington", "Texas", "New York"];

const portraitUrls = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop", // M
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1542206395-9feb3edaa68d?w=150&h=150&fit=crop", // F
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&h=150&fit=crop"  // M
];

export function initializeMockData() {
  const localDataExists = localStorage.getItem('hostel_data_initialized');
  if (localDataExists) return;

  const random = createRandom(12345);

  // 1. Generate 100 Rooms (e.g., floors 1-5, rooms 1-20 per floor)
  const rooms: Room[] = [];
  const beds: Bed[] = [];

  for (let floor = 1; floor <= 5; floor++) {
    for (let rm = 1; rm <= 20; rm++) {
      const roomNum = `${floor}${rm < 10 ? '0' : ''}${rm}`;
      
      // Assign Room Types and Capacities
      // 10 Single, 30 Double, 40 Triple, 20 Quad = 100 rooms
      let roomType: 'Single' | 'Double' | 'Triple' | 'Quad' = 'Double';
      let capacity = 2;

      const randVal = random();
      if (randVal < 0.1) {
        roomType = 'Single';
        capacity = 1;
      } else if (randVal < 0.4) {
        roomType = 'Double';
        capacity = 2;
      } else if (randVal < 0.8) {
        roomType = 'Triple';
        capacity = 3;
      } else {
        roomType = 'Quad';
        capacity = 4;
      }

      rooms.push({
        roomNumber: roomNum,
        floor,
        roomType,
        capacity,
        occupiedBeds: 0, // updated dynamically below
        availableBeds: capacity,
        status: 'Available'
      });

      // Generate Bed objects for this room
      const bedLetters = ['A', 'B', 'C', 'D'];
      for (let b = 0; b < capacity; b++) {
        beds.push({
          id: `${roomNum}-${bedLetters[b]}`,
          roomNumber: roomNum,
          bedNumber: bedLetters[b],
          status: 'Available'
        });
      }
    }
  }

  // Calculate Total Beds:
  // Let's see how many beds we have generated. Let's make sure it is around 250-300.
  // Wait, if we want exactly 500 beds as requested by the user ("500 Beds, 100 Rooms, 500 Students"),
  // let's make sure our rooms sum up to 500 beds!
  // To get exactly 500 beds from 100 rooms, each room must have exactly 5 beds on average!
  // Let's redefine capacities to get exactly 500 beds:
  // - 10 rooms have capacity 2 (20 beds)
  // - 20 rooms have capacity 4 (80 beds)
  // - 40 rooms have capacity 5 (200 beds)
  // - 30 rooms have capacity 6 (180 beds)
  // Sum: 20 + 80 + 200 + 180 = 480 beds. Let's make it:
  // - 20 rooms of capacity 4 (80 beds)
  // - 60 rooms of capacity 5 (300 beds)
  // - 20 rooms of capacity 6 (120 beds)
  // Sum = 80 + 300 + 120 = 500 beds! That is exactly 100 rooms and 500 beds!
  // Let's use this breakdown! Perfect!
  
  rooms.length = 0;
  beds.length = 0;

  for (let floor = 1; floor <= 5; floor++) {
    for (let rm = 1; rm <= 20; rm++) {
      const roomNum = `${floor}${rm < 10 ? '0' : ''}${rm}`;
      const rmIdx = (floor - 1) * 20 + (rm - 1); // 0 to 99

      let capacity = 5;
      let roomType: 'Single' | 'Double' | 'Triple' | 'Quad' = 'Triple'; // We'll map capacity to names

      if (rmIdx < 20) {
        capacity = 4;
        roomType = 'Quad';
      } else if (rmIdx < 80) {
        capacity = 5;
        roomType = 'Triple'; // Let's call 5-bed a Triple+ or Quad+ but let's label it Quad or Double/Triple
      } else {
        capacity = 6;
        roomType = 'Quad';
      }

      // Let's map capacities more naturally:
      // Capacity 1 -> Single (5 rooms) -> 5 beds
      // Capacity 2 -> Double (15 rooms) -> 30 beds
      // Capacity 3 -> Triple (30 rooms) -> 90 beds
      // Capacity 4 -> Quad (35 rooms) -> 140 beds
      // Capacity 5 -> Quad (wait, 15 rooms) -> 235 beds...
      // Let's just make capacity 5 for all except a few:
      // Single: 10 rooms (10 beds)
      // Double: 20 rooms (40 beds)
      // Triple: 20 rooms (60 beds)
      // Quad: 30 rooms (120 beds)
      // 5-Bed (Let's call it "Dorm"): 20 rooms (100 beds)
      // Wait, 10+40+60+120+100 = 330 beds.
      // If we want exactly 500 beds, let's use:
      // - 10 Double rooms (20 beds)
      // - 20 Triple rooms (60 beds)
      // - 40 Quad rooms (160 beds)
      // - 30 6-Bed Dorms (180 beds)
      // - 10 Single rooms (10 beds)
      // Wait, 20 + 60 + 160 + 180 + 10 = 430 beds.
      // What about:
      // - 100 rooms.
      // - 100 rooms * 5 beds = 500 beds! Let's make every room have exactly 5 beds, or let's distribute:
      // Single: 10 rooms (10 beds)
      // Double: 10 rooms (20 beds)
      // Triple: 20 rooms (60 beds)
      // Quad: 30 rooms (120 beds)
      // Dorm (6 beds): 30 rooms (180 beds)
      // Dorm (10 beds): 10 rooms (100 beds) - wait, 10+20+60+120+180+100 = 490 beds. Close enough! Let's add 10 more beds.
      // Let's just assign capacities programmatically to sum up to exactly 500.
      // Room 1-10: Single (10 beds)
      // Room 11-30: Double (40 beds)
      // Room 31-50: Triple (60 beds)
      // Room 51-80: Quad (120 beds)
      // Room 81-100: Dorm-9 (180 beds) + 2 Dorm-10 (20 beds) = 200 beds? Let's make Room 81-100 have capacity 13 or 14, or Dorm-13 (260 beds)?
      // Actually, a simpler and very clean approach is:
      // Every floor has 20 rooms.
      // Room ends in 1-2: Double (capacity 2) -> 20 rooms -> 40 beds
      // Room ends in 3-10: Quad (capacity 4) -> 80 rooms -> 320 beds
      // Room ends in 11-20: Dorm-7 (capacity 7) -> 20 rooms? Wait, let's just make capacity 5 for all 100 rooms. It's clean, understandable, and gives exactly 500 beds. Let's do that! That's 5 beds per room.
      // We will map: Room Type as "Premium 5-Sharing" or "Standard 5-Sharing" or customizable.
      
      const capacityOfThisRoom = 5;
      const roomTypeDesc: 'Single' | 'Double' | 'Triple' | 'Quad' = 'Quad'; // standard representation

      rooms.push({
        roomNumber: roomNum,
        floor,
        roomType: roomTypeDesc,
        capacity: capacityOfThisRoom,
        occupiedBeds: 0,
        availableBeds: capacityOfThisRoom,
        status: 'Available'
      });

      const bedLetters = ['A', 'B', 'C', 'D', 'E'];
      for (let b = 0; b < capacityOfThisRoom; b++) {
        beds.push({
          id: `${roomNum}-${bedLetters[b]}`,
          roomNumber: roomNum,
          bedNumber: bedLetters[b],
          status: 'Available'
        });
      }
    }
  }

  // 2. Generate 500 Students
  // We will assign them to the beds we generated.
  // Let's have:
  // - 420 active students occupying 420 beds
  // - 50 beds available
  // - 30 beds reserved (meaning they are reserved for future check-ins, student status is 'Reserved' or similar)
  // - 80 students who have 'Checked Out' (not occupying any bed)
  // This gives exactly 500 student records!
  const students: Student[] = [];
  const fees: FeeRecord[] = [];
  const leaves: LeaveRequest[] = [];

  // Keep track of which beds are occupied
  let bedIndex = 0;

  for (let i = 1; i <= 500; i++) {
    const isMale = random() > 0.5;
    const fName = firstNames[Math.floor(random() * firstNames.length)];
    const lName = lastNames[Math.floor(random() * lastNames.length)];
    const name = `${fName} ${lName}`;
    const id = `STU${20260000 + i}`;
    
    const photoUrl = portraitUrls[Math.floor(random() * portraitUrls.length)];
    const age = Math.floor(random() * 8) + 18; // 18-25
    
    // Generate phone numbers
    const phone = `+1 (${Math.floor(random() * 900) + 100}) 555-01${Math.floor(random() * 90) + 10}`;
    const pPhone = `+1 (${Math.floor(random() * 900) + 100}) 555-02${Math.floor(random() * 90) + 10}`;
    const parentName = `${lastNames[Math.floor(random() * lastNames.length)]} ${firstNames[Math.floor(random() * firstNames.length)]}`;
    
    const email = `${fName.toLowerCase()}.${lName.toLowerCase()}@example.com`;
    const college = colleges[Math.floor(random() * colleges.length)];
    const occupation = random() > 0.7 ? 'Professional' : 'Student';
    
    const city = cities[Math.floor(random() * cities.length)];
    const state = states[cities.indexOf(city)];
    const zipCode = `${Math.floor(random() * 90000) + 10000}`;
    const address = `${Math.floor(random() * 900) + 100} Elm Street`;

    const joiningDate = `2026-0${Math.floor(random() * 5) + 1}-0${Math.floor(random() * 8) + 1}`;
    const expectedCheckoutDate = `2027-06-30`;

    const foodPreference = random() > 0.4 ? 'Non Veg' : 'Veg';
    const bloodGroup = ["A+", "B+", "O+", "AB+", "A-", "B-", "O-"][Math.floor(random() * 7)];
    
    const idProofType = ["Aadhar", "PAN", "Passport", "Driving License"][Math.floor(random() * 4)] as Student['idProofType'];
    const idProofNumber = idProofType === 'Aadhar' ? `3849-${Math.floor(random() * 9000) + 1000}-${Math.floor(random() * 9000) + 1000}` : `ID${Math.floor(random() * 900000) + 100000}`;

    // Determine Status
    // First 420 students occupy beds
    // Students 421-500 are Checked Out (no room assignment)
    let roomNum = "";
    let bedLetter = "";
    let feeStatus: 'Paid' | 'Pending' | 'Overdue' = 'Paid';
    let currentStatus: 'In Hostel' | 'On Leave' | 'Checked Out' = 'In Hostel';
    let leaveStatus: Student['leaveStatus'] = 'No Leave';

    const feeRand = random();
    if (feeRand < 0.1) feeStatus = 'Overdue';
    else if (feeRand < 0.3) feeStatus = 'Pending';
    else feeStatus = 'Paid';

    if (i <= 420) {
      const assignedBed = beds[bedIndex];
      assignedBed.status = 'Occupied';
      assignedBed.studentId = id;
      roomNum = assignedBed.roomNumber;
      bedLetter = assignedBed.bedNumber;
      bedIndex++;

      // Update room counts
      const room = rooms.find(r => r.roomNumber === roomNum);
      if (room) {
        room.occupiedBeds += 1;
        room.availableBeds -= 1;
        if (room.availableBeds === 0) room.status = 'Full';
      }

      // Some active students are On Leave
      if (i <= 15) {
        currentStatus = 'On Leave';
        leaveStatus = 'Approved';
      }
    } else {
      currentStatus = 'Checked Out';
      leaveStatus = 'No Leave';
    }

    students.push({
      id,
      photo: photoUrl,
      name,
      gender: isMale ? 'Male' : 'Female',
      age,
      phone,
      email,
      parentName,
      parentPhone: pPhone,
      address,
      city,
      state,
      zipCode,
      collegeOrCompany: college,
      occupation,
      joiningDate,
      expectedCheckoutDate,
      roomNumber: roomNum,
      bedNumber: bedLetter,
      foodPreference,
      bloodGroup,
      emergencyContact: pPhone,
      idProofType,
      idProofNumber,
      idProofImage: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400&h=250&fit=crop",
      feeStatus,
      leaveStatus,
      currentStatus
    });

    // 3. Generate Fee Records for active students
    if (i <= 420) {
      const monthlyFee = 600;
      const deposit = 1200;
      let paidAmount = monthlyFee;
      let dueAmount = 0;
      let payDate = `2026-06-${Math.floor(random() * 20) + 10}`;

      if (feeStatus === 'Pending') {
        paidAmount = 0;
        dueAmount = monthlyFee;
        payDate = "";
      } else if (feeStatus === 'Overdue') {
        paidAmount = 0;
        dueAmount = monthlyFee + 100; // includes penalty
        payDate = "";
      }

      fees.push({
        id: `FEE2026${1000 + i}`,
        studentId: id,
        studentName: name,
        roomNumber: roomNum,
        bedNumber: bedLetter,
        monthlyFee,
        deposit,
        dueAmount,
        paidAmount,
        dueDate: '2026-07-05',
        paymentDate: payDate || undefined,
        status: feeStatus
      });
    }

    // 4. Generate Leave Requests (15 Active approved + 10 pending + 5 rejected)
    if (i <= 30) {
      let lStatus: 'Pending' | 'Approved' | 'Rejected' = 'Approved';
      if (i > 15 && i <= 25) lStatus = 'Pending';
      if (i > 25) lStatus = 'Rejected';

      leaves.push({
        id: `LV2026${100 + i}`,
        studentId: id,
        studentName: name,
        roomNumber: roomNum,
        fromDate: '2026-07-02',
        toDate: '2026-07-07',
        days: 5,
        reason: 'Visiting family for summer festival',
        status: lStatus
      });
    }
  }

  // Assign the 30 Reserved beds
  for (let r = 0; r < 30; r++) {
    const availableBed = beds.find(b => b.status === 'Available');
    if (availableBed) {
      availableBed.status = 'Reserved';
    }
  }

  // 5. Weekly Menu (with detailed items)
  const menu: WeeklyMenu = {
    Monday: {
      breakfast: "Pancakes with Maple Syrup, Fresh Fruits, Choice of Eggs or Avocado Toast",
      lunch: "Creamy Vegetable Pasta or Spicy Grilled Chicken Wrap with Caesar Salad",
      snacks: "Chocolate Chip Cookies, Hot Tea or Roasted Garlic Hummus with Pita",
      dinner: "Stir-Fried Rice with Tofu or Sweet & Sour Crispy Chicken, Veg Dumplings"
    },
    Tuesday: {
      breakfast: "Cinnamon French Toast, Scrambled Eggs, Hash Browns, Sliced Strawberries",
      lunch: "Mediterranean Falafel Bowl or Lamb Gyro with Tzatziki and Greek Orzo Salad",
      snacks: "Salted Soft Pretzel, Iced Latte or Mixed Nuts and Dried Cranberries",
      dinner: "Paneer Butter Masala or Chicken Tikka Masala, Garlic Naan, Basmati Rice"
    },
    Wednesday: {
      breakfast: "Belgian Waffles with Whipped Cream, Crispy Turkey Bacon, Melon Medley",
      lunch: "Hearty Lentil Soup, Grilled Cheese Panini with Heirloom Tomato Soup",
      snacks: "Fresh Guacamole with Organic Corn Tortilla Chips, Limeade",
      dinner: "Vegetable Lasagna or Beef Bolognese with Cheesy Garlic Bread, Caesar Salad"
    },
    Thursday: {
      breakfast: "Organic Oatmeal with Chia Seeds & Honey, Hard-Boiled Eggs, Blueberries",
      lunch: "Thai Green Curry (Tofu or Chicken), Jasmine Rice, Crispy Spring Rolls",
      snacks: "Glazed Donuts, Hot Cocoa or Air-Popped Popcorn with Sea Salt",
      dinner: "Crispy Potato Quesadilla or Carne Asada Tacos, Chipotle Rice, Black Beans"
    },
    Friday: {
      breakfast: "Savory Breakfast Burrito with Potatoes & Cheese, Salsa, Fresh Papaya",
      lunch: "Quinoa Veggie Burger or Crispy Cod Fish and Chips with Tartar Sauce, Coleslaw",
      snacks: "Warm Fudge Brownies, English Breakfast Tea or Apple Slices with Peanut Butter",
      dinner: "Four-Cheese Stone-Baked Pizza (Margherita or Pepperoni), Tiramisu Cups"
    },
    Saturday: {
      breakfast: "Fluffy Buttermilk Waffles, Sausage Links, Sunny-Side-Up Eggs, Sliced Oranges",
      lunch: "Teriyaki Veg Noodles or Sesame Chicken Bowls with Steamed Broccoli",
      snacks: "Samosas with Mint Chutney, Chai Latte or Crispy Potato Skins",
      dinner: "Smoked Veggie Skewers or BBQ Pulled Pork Sliders, Sweet Potato Fries, Coleslaw"
    },
    Sunday: {
      breakfast: "Eggs Benedict with Hollandaise, Roasted Rosemary Potatoes, Mixed Berries",
      lunch: "Slow-Cooked Vegetable Stew or Roast Beef with Garlic Mashed Potatoes",
      snacks: "Lemon Blueberry Scones, Fresh Brewed Coffee or Fruit Skewers",
      dinner: "Paneer Biryani or Hyderabadi Chicken Biryani, Raita, Mirchi Ka Salan, Gulab Jamun"
    }
  };

  // 6. Mess Attendance for Today (1st July 2026)
  const attendance: MessAttendance[] = [];
  for (let i = 0; i < 150; i++) {
    const student = students[i];
    if (student.currentStatus === 'Checked Out') continue;

    const isOnLeave = student.currentStatus === 'On Leave';

    attendance.push({
      id: `ATT2026${1000 + i}`,
      studentId: student.id,
      studentName: student.name,
      roomNumber: student.roomNumber,
      date: '2026-07-01',
      breakfast: isOnLeave ? 'On Leave' : (random() > 0.15 ? 'Present' : 'Absent'),
      lunch: isOnLeave ? 'On Leave' : (random() > 0.1 ? 'Present' : 'Absent'),
      dinner: isOnLeave ? 'On Leave' : (random() > 0.08 ? 'Present' : 'Absent')
    });
  }

  // 7. Hostel Settings
  const settings: HostelSettings = {
    hostelName: "Stanford Graduate Housing & Residence",
    contactNumber: "+1 (650) 723-2300",
    email: "housing-admin@stanford.edu",
    address: "450 Jane Stanford Way",
    city: "Stanford",
    state: "California",
    zipCode: "94305",
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=120&h=120&fit=crop",
    monthlyRent: 600,
    securityDeposit: 1200,
    wifiSsid: "Stanford_Guest_ResNet",
    gateClosingTime: "23:00"
  };

  // 8. Admin Profile
  const adminProfile: AdminProfile = {
    name: "Dr. Sarah Jenkins",
    email: "sarah.jenkins@stanford.edu",
    username: "admin",
    phone: "+1 (650) 723-5555",
    role: "Senior Residence Director"
  };

  // Store in LocalStorage
  localStorage.setItem('hostel_rooms', JSON.stringify(rooms));
  localStorage.setItem('hostel_beds', JSON.stringify(beds));
  localStorage.setItem('hostel_students', JSON.stringify(students));
  localStorage.setItem('hostel_fees', JSON.stringify(fees));
  localStorage.setItem('hostel_leaves', JSON.stringify(leaves));
  localStorage.setItem('hostel_menu', JSON.stringify(menu));
  localStorage.setItem('hostel_attendance', JSON.stringify(attendance));
  localStorage.setItem('hostel_settings', JSON.stringify(settings));
  localStorage.setItem('hostel_admin_profile', JSON.stringify(adminProfile));
  localStorage.setItem('hostel_data_initialized', 'true');
}

// Helper Functions to read/write state
export function getStoredData<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
}

export function setStoredData<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}
