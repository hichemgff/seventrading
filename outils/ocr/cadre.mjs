/* Le décor qu'OpenCV.js et PaddleOCR.js attendent d'une page, dans un worker : une toile (OffscreenCanvas) à la place de
   document.createElement('canvas'), et les classes qu'OpenCV teste avant de lire une image (cv.imread). Importé en premier :
   un module s'évalue avant ceux qui le suivent. */
const G=globalThis;
if(typeof G.OffscreenCanvas==='function'){
  if(typeof G.HTMLCanvasElement==='undefined')G.HTMLCanvasElement=G.OffscreenCanvas;
  if(typeof G.HTMLImageElement==='undefined')G.HTMLImageElement=function HTMLImageElement(){};
  if(typeof G.document==='undefined')G.document={createElement:()=>new G.OffscreenCanvas(1,1),getElementById:()=>null};
}
