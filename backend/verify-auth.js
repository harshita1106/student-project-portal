import { hashPassword, comparePassword, generateToken, verifyToken } from './src/utils/auth.js';

console.log('--- STARTING BACKEND AUTH UTILITY SANITY TEST ---');

// 1. Password Hashing Test
const pass = 'StudentPassword123';
console.log(`\n1. Hashing password: "${pass}"`);
const hashed = hashPassword(pass);
console.log(`Hashed Result: ${hashed}`);

// 2. Password Match Test
console.log('\n2. Verifying correct password matches hash...');
const isMatch = comparePassword(pass, hashed);
console.log(`Verification Result: ${isMatch ? '✅ MATCH SUCCESS' : '❌ MATCH FAILED'}`);

// 3. Password Mismatch Test
const wrongPass = 'WrongPassword';
console.log(`\n3. Verifying wrong password: "${wrongPass}" does not match hash...`);
const isWrongMatch = comparePassword(wrongPass, hashed);
console.log(`Verification Result: ${!isWrongMatch ? '✅ CORRECTLY DISALLOWED' : '❌ INCORRECTLY ALLOWED'}`);

// 4. JWT Token Generation Test
const mockUser = { _id: 'test-user-id-100', email: 'test@portal.edu', role: 'Student' };
console.log('\n4. Generating JWT for mock user:', mockUser);
const token = generateToken(mockUser);
console.log(`Generated JWT: ${token.substring(0, 30)}... [length: ${token.length}]`);

// 5. JWT Token Verification Test
console.log('\n5. Decoding and verifying JWT...');
const decoded = verifyToken(token);
if (decoded && decoded.id === mockUser._id && decoded.role === mockUser.role) {
  console.log('✅ JWT SIGN & VERIFY SUCCESS');
} else {
  console.log('❌ JWT VERIFY FAILED');
}

console.log('\n--- AUTH SANITY TEST COMPLETED ---');
