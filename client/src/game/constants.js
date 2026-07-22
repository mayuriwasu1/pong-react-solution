// Shared game constants.
// The board is a classic Pong court rotated 90°: paddles sit at the TOP and
// BOTTOM, the mouse slides your paddle left/right, and the ball travels up/down.

export const CANVAS_W = 800;
export const CANVAS_H = 600;

export const PADDLE_W = 120; // paddles are wide + short (horizontal)
export const PADDLE_H = 14;
export const PADDLE_GAP = 24; // distance from the edge to the paddle

export const BALL_R = 10;

export const INIT_SPEED_X = 4;
export const INIT_SPEED_Y = 5;
export const SPEED_UP = 1.03; // ball speeds up a little on every paddle hit
export const MAX_SPEED = 14;

export const COMPUTER_SPEED = 4; // only used by the single-player AI
