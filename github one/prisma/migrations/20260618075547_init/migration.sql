-- CreateEnum
CREATE TYPE "AdmissionCategory" AS ENUM ('OPEN', 'SEBC', 'SC', 'ST');

-- CreateTable
CREATE TABLE "colleges" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,

    CONSTRAINT "colleges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "branches" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "college_id" INTEGER NOT NULL,

    CONSTRAINT "branches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cutoffs" (
    "id" SERIAL NOT NULL,
    "year" INTEGER NOT NULL,
    "category" "AdmissionCategory" NOT NULL,
    "closing_merit_rank" INTEGER NOT NULL,
    "branch_id" INTEGER NOT NULL,

    CONSTRAINT "cutoffs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "colleges_name_key" ON "colleges"("name");

-- CreateIndex
CREATE UNIQUE INDEX "branches_college_id_name_key" ON "branches"("college_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "cutoffs_branch_id_year_category_key" ON "cutoffs"("branch_id", "year", "category");

-- AddForeignKey
ALTER TABLE "branches" ADD CONSTRAINT "branches_college_id_fkey" FOREIGN KEY ("college_id") REFERENCES "colleges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cutoffs" ADD CONSTRAINT "cutoffs_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE;
