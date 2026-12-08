// Plik testowy dla schematów walidacji w module akademickim

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
    uuidSchema,
    gradeValueSchema,
    gradeCreateSchema,
    gradeUpdateSchema,
    courseCreateSchema,
    courseUpdateSchema,
    enrollmentCreateSchema,
    studentSearchSchema
} from './academic.schema.js';

const validId = '550e8400-e29b-41d4-a716-446655440000';

const validGrade = {
    enrollmentId: validId,
    attempt: 1,
    value: 4.5
};

const validCourse = {
    code: 'TEST101',
    name: 'Programowanie',
    description: 'Kurs testowy',
    ects: 5,
    semesterId: validId
};

// UUID

test('UUID: accepts valid identifier', () => {
    assert.equal(
        uuidSchema.safeParse(validId).success,
        true
    );
});

test('UUID: rejects invalid identifier', () => {
    assert.equal(
        uuidSchema.safeParse('123').success,
        false
    );
});

// Ocena

test('Grade: accepts all allowed values', () => {
    for (const value of [2, 3, 3.5, 4, 4.5, 5]) {
        assert.equal(
            gradeValueSchema.safeParse(value).success,
            true
        );
    }
});

test('Grade: rejects invalid values', () => {
    for (const value of [0, 1, 2.5, 3.2, 5.5, 6, -1, '4']) {
        assert.equal(
            gradeValueSchema.safeParse(value).success,
            false
        );
    }
});

// Wystawianie oceny

test('Grade creation: accepts valid data', () => {
    assert.equal(
        gradeCreateSchema.safeParse(validGrade).success,
        true
    );
});

test('Grade creation: accepts second attempt', () => {
    assert.equal(
        gradeCreateSchema.safeParse({
            ...validGrade,
            attempt: 2
        }).success,
        true
    );
});

test('Grade creation: rejects third attempt', () => {
    assert.equal(
        gradeCreateSchema.safeParse({
            ...validGrade,
            attempt: 3
        }).success,
        false
    );
});

test('Grade creation: rejects invalid enrollment ID', () => {
    assert.equal(
        gradeCreateSchema.safeParse({
            ...validGrade,
            enrollmentId: 'invalid'
        }).success,
        false
    );
});

test('Grade creation: rejects missing value', () => {
    assert.equal(
        gradeCreateSchema.safeParse({
            enrollmentId: validId,
            attempt: 1
        }).success,
        false
    );
});

test('Grade creation: rejects unknown fields', () => {
    assert.equal(
        gradeCreateSchema.safeParse({
            ...validGrade,
            lecturerId: validId
        }).success,
        false
    );
});

test('Grade creation: rejects too long comment', () => {
    assert.equal(
        gradeCreateSchema.safeParse({
            ...validGrade,
            comment: 'a'.repeat(2001)
        }).success,
        false
    );
});

// Aktualizacja oceny

test('Grade update: accepts valid value', () => {
    assert.equal(
        gradeUpdateSchema.safeParse({
            value: 5
        }).success,
        true
    );
});

test('Grade update: accepts comment only', () => {
    assert.equal(
        gradeUpdateSchema.safeParse({
            comment: 'Poprawiona ocena'
        }).success,
        true
    );
});

test('Grade update: accepts null comment', () => {
    assert.equal(
        gradeUpdateSchema.safeParse({
            comment: null
        }).success,
        true
    );
});

test('Grade update: rejects empty object', () => {
    assert.equal(
        gradeUpdateSchema.safeParse({}).success,
        false
    );
});

test('Grade update: rejects invalid value', () => {
    assert.equal(
        gradeUpdateSchema.safeParse({
            value: 6
        }).success,
        false
    );
});

test('Grade update: rejects attempt modification', () => {
    assert.equal(
        gradeUpdateSchema.safeParse({
            attempt: 2
        }).success,
        false
    );
});

// Course creation

test('Course creation: accepts valid data', () => {
    assert.equal(
        courseCreateSchema.safeParse(validCourse).success,
        true
    );
});

test('Course creation: accepts missing description', () => {
    assert.equal(
        courseCreateSchema.safeParse({
            code: 'TEST101',
            name: 'Programowanie',
            ects: 5,
            semesterId: validId
        }).success,
        true
    );
});

test('Course creation: rejects empty name', () => {
    assert.equal(
        courseCreateSchema.safeParse({
            ...validCourse,
            name: '   '
        }).success,
        false
    );
});

test('Course creation: rejects too short code', () => {
    assert.equal(
        courseCreateSchema.safeParse({
            ...validCourse,
            code: 'A'
        }).success,
        false
    );
});

test('Course creation: rejects invalid ECTS values', () => {
    for (const ects of [-1, 31, 2.5, '5']) {
        assert.equal(
            courseCreateSchema.safeParse({
                ...validCourse,
                ects
            }).success,
            false
        );
    }
});

test('Course creation: accepts ECTS boundary values', () => {
    for (const ects of [0, 30]) {
        assert.equal(
            courseCreateSchema.safeParse({
                ...validCourse,
                ects
            }).success,
            true
        );
    }
});

test('Course creation: rejects invalid semester ID', () => {
    assert.equal(
        courseCreateSchema.safeParse({
            ...validCourse,
            semesterId: 'invalid'
        }).success,
        false
    );
});

test('Course creation: trims text fields', () => {
    const result = courseCreateSchema.parse({
        ...validCourse,
        code: ' TEST101 ',
        name: ' Programowanie '
    });

    assert.equal(result.code, 'TEST101');
    assert.equal(result.name, 'Programowanie');
});

// Aktualizacja kursu

test('Course update: accepts partial update', () => {
    assert.equal(
        courseUpdateSchema.safeParse({
            name: 'Nowa nazwa kursu'
        }).success,
        true
    );
});

test('Course update: rejects empty object', () => {
    assert.equal(
        courseUpdateSchema.safeParse({}).success,
        false
    );
});

test('Course update: rejects semester modification', () => {
    assert.equal(
        courseUpdateSchema.safeParse({
            semesterId: validId
        }).success,
        false
    );
});

test('Course update: rejects invalid ECTS', () => {
    assert.equal(
        courseUpdateSchema.safeParse({
            ects: -5
        }).success,
        false
    );
});

// Zapisywanie studenta na kurs

test('Enrollment: accepts valid student ID', () => {
    assert.equal(
        enrollmentCreateSchema.safeParse({
            studentId: validId
        }).success,
        true
    );
});

test('Enrollment: rejects invalid student ID', () => {
    assert.equal(
        enrollmentCreateSchema.safeParse({
            studentId: 'invalid'
        }).success,
        false
    );
});

test('Enrollment: rejects missing student ID', () => {
    assert.equal(
        enrollmentCreateSchema.safeParse({}).success,
        false
    );
});

test('Enrollment: rejects unknown fields', () => {
    assert.equal(
        enrollmentCreateSchema.safeParse({
            studentId: validId,
            courseOfferingId: validId
        }).success,
        false
    );
});

// Poszukiwanie studenta        

test('Student search: accepts valid search query', () => {
    assert.equal(
        studentSearchSchema.safeParse('Kowalski').success,
        true
    );
});

test('Student search: rejects too short query', () => {
    assert.equal(
        studentSearchSchema.safeParse('K').success,
        false
    );
});

test('Student search: rejects empty query', () => {
    assert.equal(
        studentSearchSchema.safeParse('   ').success,
        false
    );
});

test('Student search: rejects too long query', () => {
    assert.equal(
        studentSearchSchema.safeParse(
            'a'.repeat(101)
        ).success,
        false
    );
});

test('Student search: trims query', () => {
    assert.equal(
        studentSearchSchema.parse(' Kowalski '),
        'Kowalski'
    );
});