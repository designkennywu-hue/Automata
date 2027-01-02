// inDish in room-mesh.js. The outside foot ends at radius .33, where it
// bears on the inside segment from (.29,.27) to (.35,.361) of the dish
// below. Measured on the 24 shared radial planes of the two profiles.
export const dishStep=height=>height*(.27+(.33-.29)/(.35-.29)*(.361-.27));
