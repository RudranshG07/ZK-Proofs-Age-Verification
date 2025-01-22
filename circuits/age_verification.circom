pragma circom 2.0.0;

include "node_modules/circomlib/circuits/comparators.circom";
include "node_modules/circomlib/circuits/poseidon.circom";

template AgeVerification() {
    signal input birthYear;
    signal input birthMonth;
    signal input birthDay;
    signal input currentYear;
    signal input currentMonth;
    signal input currentDay;
    signal input minAge;
    signal input salt;
    
    signal output isValid;
    signal output commitment;
    
    // Calculate age with precise month/day handling
    signal yearAge;
    signal monthAdjustment;
    signal calculatedAge;
    
    // Basic age calculation
    yearAge <== currentYear - birthYear;
    
    // Check if birthday has passed this year
    component monthLess = LessThan(8);
    monthLess.in[0] <== currentMonth;
    monthLess.in[1] <== birthMonth;
    
    component monthEqual = IsEqual();
    monthEqual.in[0] <== currentMonth;
    monthEqual.in[1] <== birthMonth;
    
    component dayLess = LessThan(8);
    dayLess.in[0] <== currentDay;
    dayLess.in[1] <== birthDay;
    
    // If current month < birth month, or same month but current day < birth day
    // then birthday hasn't passed this year, subtract 1 from age
    monthAdjustment <== monthLess.out + (monthEqual.out * dayLess.out);
    calculatedAge <== yearAge - monthAdjustment;
    
    // Check if calculated age meets minimum requirement
    component ageCheck = GreaterEqThan(8);
    ageCheck.in[0] <== calculatedAge;
    ageCheck.in[1] <== minAge;
    
    isValid <== ageCheck.out;
    
    // Generate commitment hash using Poseidon
    component hasher = Poseidon(4);
    hasher.inputs[0] <== birthYear;
    hasher.inputs[1] <== birthMonth;
    hasher.inputs[2] <== birthDay;
    hasher.inputs[3] <== salt;
    
    commitment <== hasher.out;
    
    // Input validation constraints
    component yearMin = GreaterEqThan(12);
    yearMin.in[0] <== birthYear;
    yearMin.in[1] <== 1900;
    yearMin.out === 1;
    
    component yearMax = LessEqThan(12);
    yearMax.in[0] <== birthYear;
    yearMax.in[1] <== 2010;
    yearMax.out === 1;
    
    component monthMin = GreaterEqThan(4);
    monthMin.in[0] <== birthMonth;
    monthMin.in[1] <== 1;
    monthMin.out === 1;
    
    component monthMax = LessEqThan(4);
    monthMax.in[0] <== birthMonth;
    monthMax.in[1] <== 12;
    monthMax.out === 1;
    
    component dayMin = GreaterEqThan(5);
    dayMin.in[0] <== birthDay;
    dayMin.in[1] <== 1;
    dayMin.out === 1;
    
    component dayMax = LessEqThan(5);
    dayMax.in[0] <== birthDay;
    dayMax.in[1] <== 31;
    dayMax.out === 1;
}

component main = AgeVerification();