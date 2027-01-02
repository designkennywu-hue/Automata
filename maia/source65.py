from types65 import *
import pymupdf as fitz
folder0=cache/'places65'
if __name__=='__main__':
 for pdf in folder0.glob('*.pdf'):
  if not pdf.read_bytes().startswith(b'%PDF'):continue
  doc=fitz.open(pdf)
  print(pdf.name,len(doc),[len(page.get_text())for page in doc][:10],doc[0].get_text().replace('\n',' ')[:95])
  for i,page0 in enumerate(doc):
   if i>7:break
   page0.get_pixmap(matrix=fitz.Matrix(*([min(2.2,1560/max(page0.rect.width,page0.rect.height))]*2))).save(str(folder0/(pdf.stem+str(i)+'.png')))
