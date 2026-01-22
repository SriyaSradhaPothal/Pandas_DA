
import { DatasetType, DataRow } from './types';

export const TITANIC_SAMPLE: DataRow[] = [
  { PassengerId: 1, Survived: 0, Pclass: 3, Name: "Braund, Mr. Owen Harris", Sex: "male", Age: 22, SibSp: 1, Parch: 0, Ticket: "A/5 21171", Fare: 7.25, Cabin: null, Embarked: "S" },
  { PassengerId: 2, Survived: 1, Pclass: 1, Name: "Cumings, Mrs. John Bradley (Florence Briggs Thayer)", Sex: "female", Age: 38, SibSp: 1, Parch: 0, Ticket: "PC 17599", Fare: 71.2833, Cabin: "C85", Embarked: "C" },
  { PassengerId: 3, Survived: 1, Pclass: 3, Name: "Heikkinen, Miss. Laina", Sex: "female", Age: 26, SibSp: 0, Parch: 0, Ticket: "STON/O2. 3101282", Fare: 7.925, Cabin: null, Embarked: "S" },
  { PassengerId: 4, Survived: 1, Pclass: 1, Name: "Futrelle, Mrs. Jacques Heath", Sex: "female", Age: 35, SibSp: 1, Parch: 0, Ticket: "113803", Fare: 53.1, Cabin: "C123", Embarked: "S" },
  { PassengerId: 5, Survived: 0, Pclass: 3, Name: "Allen, Mr. William Henry", Sex: "male", Age: 35, SibSp: 0, Parch: 0, Ticket: "373450", Fare: 8.05, Cabin: null, Embarked: "S" },
  { PassengerId: 6, Survived: 0, Pclass: 3, Name: "Moran, Mr. James", Sex: "male", Age: null, SibSp: 0, Parch: 0, Ticket: "330877", Fare: 8.4583, Cabin: null, Embarked: "Q" },
  { PassengerId: 7, Survived: 0, Pclass: 1, Name: "McCarthy, Mr. Timothy J", Sex: "male", Age: 54, SibSp: 0, Parch: 0, Ticket: "17463", Fare: 51.8625, Cabin: "E46", Embarked: "S" },
  { PassengerId: 8, Survived: 0, Pclass: 3, Name: "Palsson, Master. Gosta Leonard", Sex: "male", Age: 2, SibSp: 3, Parch: 1, Ticket: "349909", Fare: 21.075, Cabin: null, Embarked: "S" },
  { PassengerId: 1, Survived: 0, Pclass: 3, Name: "Braund, Mr. Owen Harris", Sex: "male", Age: 22, SibSp: 1, Parch: 0, Ticket: "A/5 21171", Fare: 7.25, Cabin: null, Embarked: "S" } // DUPLICATE
];

export const HOUSE_PRICES_SAMPLE: DataRow[] = [
  { Id: 1, MSSubClass: 60, LotFrontage: 65, LotArea: 8450, Street: "Pave", Neighborhood: "CollgCr", OverallQual: 7, YearBuilt: 2003, SalePrice: 208500 },
  { Id: 2, MSSubClass: 20, LotFrontage: 80, LotArea: 9600, Street: "Pave", Neighborhood: "Veenker", OverallQual: 6, YearBuilt: 1976, SalePrice: 181500 },
  { Id: 3, MSSubClass: 60, LotFrontage: 68, LotArea: 11250, Street: "Pave", Neighborhood: "CollgCr", OverallQual: 7, YearBuilt: 2001, SalePrice: 223500 },
  { Id: 4, MSSubClass: 70, LotFrontage: 60, LotArea: 9550, Street: "Pave", Neighborhood: "Crawfor", OverallQual: 7, YearBuilt: 1915, SalePrice: 140000 },
  { Id: 5, MSSubClass: 60, LotFrontage: 84, LotArea: 14260, Street: "Pave", Neighborhood: "NoRidge", OverallQual: 8, YearBuilt: 2000, SalePrice: 250000 },
  { Id: 6, MSSubClass: 50, LotFrontage: 85, LotArea: 14115, Street: "Pave", Neighborhood: "Mitchel", OverallQual: 5, YearBuilt: 1993, SalePrice: 143000 },
  { Id: 7, MSSubClass: 20, LotFrontage: 75, LotArea: 10084, Street: "Pave", Neighborhood: "Somerst", OverallQual: 8, YearBuilt: 2004, SalePrice: 307000 },
  { Id: 7, MSSubClass: 20, LotFrontage: 75, LotArea: 10084, Street: "Pave", Neighborhood: "Somerst", OverallQual: 8, YearBuilt: 2004, SalePrice: 307000 } // DUPLICATE
];

export const STUDENTS_SAMPLE: DataRow[] = [
  { gender: "female", race: "group B", parent_education: "bachelor's degree", lunch: "standard", test_prep: "none", math_score: 72, reading_score: 72, writing_score: 74 },
  { gender: "female", race: "group C", parent_education: "some college", lunch: "standard", test_prep: "completed", math_score: 69, reading_score: 90, writing_score: 88 },
  { gender: "female", race: "group B", parent_education: "master's degree", lunch: "standard", test_prep: "none", math_score: 90, reading_score: 95, writing_score: 93 },
  { gender: "male", race: "group A", parent_education: "associate's degree", lunch: "free/reduced", test_prep: "none", math_score: 47, reading_score: 57, writing_score: 44 },
  { gender: "male", race: "group C", parent_education: "some college", lunch: "standard", test_prep: "none", math_score: 76, reading_score: 78, writing_score: 75 },
  { gender: "female", race: "group B", parent_education: "some college", lunch: "standard", test_prep: "none", math_score: 71, reading_score: 83, writing_score: 78 },
  { gender: "female", race: "group B", parent_education: "some college", lunch: "standard", test_prep: "none", math_score: 71, reading_score: 83, writing_score: 78 } // DUPLICATE
];
