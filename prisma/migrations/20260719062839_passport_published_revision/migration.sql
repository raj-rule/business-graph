-- AlterTable
ALTER TABLE "BusinessPassport" ADD COLUMN     "publishedRevisionId" UUID;

-- AddForeignKey
ALTER TABLE "BusinessPassport" ADD CONSTRAINT "BusinessPassport_publishedRevisionId_fkey" FOREIGN KEY ("publishedRevisionId") REFERENCES "PassportRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;
