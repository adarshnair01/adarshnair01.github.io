// Content for the "Off the clock" page (/life/).

// [city, short year label, card kicker, card text]
export const STOPS = [
    ['Kannur', 'roots', 'Where the family is from', 'Kerala. The roots of the route.'],
    ['Ahmedabad', 'until 2009', 'Stop 1 · until 2009', 'Born and raised in Ahmedabad, Gujarat.'],
    ['Bhavnagar', '2009–13', 'Stop 2 · 2009 – 2013', 'B.E. in Information Technology at Government Engineering College, Bhavnagar.'],
    ['Hyderabad', '2013–14', 'Stop 3 · 2013 – 2014', 'Back to the books: GATE coaching.'],
    ['Allahabad', '2014–16', 'Stop 4 · 2014 – 2016', 'M.Tech in Robotics and Automation at IIIT Allahabad.'],
    ['Hyderabad', '2016–17', 'Stop 5 · 2016 – 2017', 'First job: software engineer at MAQ Software.'],
    ['Gurgaon', '2017–20', 'Stop 6 · 2017 – about 2020', 'Kvantum Inc.: from data scientist to principal data scientist.'],
    ['Bengaluru', 'now', 'Stop 7 · now', 'Home. Working remotely and leading data science at Yum!.'],
];

// City positions in the map outline's coordinate space (see india.json).
export const CITY = [[150.3, 588], [92.3, 341.9], [83.6, 370.6], [214.9, 468], [284.4, 286.2], [214.9, 468], [184.6, 215], [196.2, 564.3]];

// Route segments: [control point, from stop, to stop].
export const SEG = [[[70, 352], 1, 2], [[150, 450], 2, 3], [[292, 400], 3, 4], [[214, 372], 4, 5], [[116, 330], 5, 6], [[300, 380], 6, 7]];

// Where each stop sits along the route (0..1), used by the scroll and the stop buttons.
export const STOP_AT = [0, 0, 0.029, 0.162, 0.325, 0.484, 0.702, 1];

export const FAMILY = ['Mom', 'Dad', 'My wife', 'Me', 'My brother', 'My father-in-law', 'My mother-in-law'];

// Lines the chess bot says. Short, and in Adarsh's voice.
export const CHESS_LINES = {
    start: ['Your move. I\'ll try not to blunder.', 'White or black, I\'m ready.', 'Let\'s play. No takebacks. Okay, a few.'],
    think: ['Thinking…', 'Hmm…', 'Let me see…'],
    botCapture: ['Thanks, I\'ll take that.', 'That piece looked lonely.', 'Free material? Don\'t mind if I do.'],
    youCapture: ['Fair. I saw that coming. Mostly.', 'Ouch. Noted.', 'Okay, okay. Good trade for you.'],
    botCheck: ['Check. Breathe.', 'Check!', 'Your king looks nervous.'],
    youCheck: ['Ooh, check. Okay.', 'Check, huh. Bold.', 'Fine, I\'ll move.'],
    botWin: ['Checkmate. Good game! Rematch?'],
    youWin: ['Checkmate. You got me. Well played!'],
    draw: ['A draw. Honours even.'],
    quiet: ['Your move.', 'Over to you.', 'Interesting…', 'I like this position.'],
};
