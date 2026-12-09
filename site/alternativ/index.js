// Register över alla alternativ som visas på sajten, i den ordning de listas.
// Lägg till ett nytt alternativ: skapa site/alternativ/<id>/modell.js och lägg till id:t här.
export const ALTERNATIV = ['alternativ-3', 'alternativ-2', 'alternativ-1'];

// Det alternativ vi arbetar med just nu. Märks "Aktivt" i listan. Övriga i ALTERNATIV märks "Äldre"
// och får en länk till det aktiva. Byt här när ett nytt alternativ tar över – id:n byts aldrig,
// så att länkar som redan skickats fortsätter att fungera.
export const AKTIVT = 'alternativ-3';

// Arkiverade alternativ: visas inte i listan men går att öppna med direktlänk
// (#/<id>/visualisering) och valideras fortfarande. Används som mallar/referens.
export const ARKIV = ['exempel-dorrar', 'exempel-lador'];
