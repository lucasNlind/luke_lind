interface Book {
    title: string;
    author: string;
    review: string[];
    quote?: string;
}

export const BOOKS: Book[] = [
    {
        title: 'Conscious Business',
        author: 'Fred Kofman',
        review: [
            'As an engineer by trade, I’ve had to work hard to develop my social and emotional intelligence - especially as I’ve stepped into leadership roles.',
            'Kofman opens your eyes to the benefits of fostering both humility and empathy in an organization, which can only be achieved by living consciously.'
        ],
        quote: 'Living consciously is a state of being mentally active rather than passive. It is the ability to look at the world through fresh eyes. It is intelligence taking joy in its own function.'
    },
    {
        title: 'Skin In The Game',
        author: 'Nassim Nicholas Taleb',
        review: [
            'Taleb is an absolute savage, and as much as I appreciate the way he chirps consultants and economists, his insights on risk are really eye-opening.',
            'Having skin in the game means you have something to lose, and in most cases that means you can be trusted. Consultants, on the other hand, assume low risk and high upside - an asymmetry. '
        ]
    },
    {
        title: 'The Hard Thing About Hard Things',
        author: 'Ben Horowitz',
        review: [
            'There are so many unknowns when you’re starting a company, and yet the buck always stops with you. Every day, you’re faced with decision after decision that you feel impossibly equipped to make.',
            'Ben shares some incredibly practical and relevant advice for founders at any stage through his own experiences in entrepreneurship. A must read for any founder.'
        ],
    },
    
    {
        title: 'Poor Charlie\'s Almanack',
        author: 'Charlie Munger',
        review: [
            'I find myself turning back to the ideas of this book constantly, particularly as it relates to incentives and understanding the basics of human psychology.',
            'Besides that, you get to step into the mind of one of greatest investors of our time. You’ll find his approach to investing to be surprisingly simple.'
        ]
    },
    {
        title: 'The Alchemist',
        author: 'Paulo Coelho',
        review: [
            'If you’re on the cusp of discovering your true self and life’s purpose, this book will hit home like no other. The story is so simple, but the messages you’ll find inside are profound.',
            'It’s a quick read, and I think it came to me at the perfect time. It left me incredibly inspired, and I think it will leave you the same.'
        ],
    },
    {
        title: 'The Emperor of All Maladies',
        author: 'Siddhartha Mukherjee',
        review: [
            'All of Sid’s books are awesome, but this one is a must-read for anyone interested in the history of cancer. The author keeps the text super engaging, and you walk away with a better understanding and appreciation for all of the advances we’ve made in the last century.',
            'It’s also a great read if you’re looking for some brain candy. The book is super digestible and can be easily finished in a weekend.'
        ]
    },
    {
        title: 'Antifragile',
        author: 'Nassim Nicholas Taleb',
        review: [
            'Another banger from Taleb. This one opens your eyes to the concept of anti-fragility - which is when something thrives when exposed to uncertainty and volatility.',
            'The way he ties his concepts to the world at large and everyday life is really interesting, and I think it’s a must-read for anyone looking to understand the world just a little bit better.'
        ],
        quote: 'And, as expected, via negative is part of classical wisdom...keeping one’s distance from an ignorant person is equivalent to keeping company with a wise man.'
    },
    {
        title: 'Zero To One',
        author: 'Peter Thiel',
        review: [
            'Seminal entrepreneurial wisdom from Thiel.',
        ],
    },
    {
        title: 'Annhilation',
        author: 'Ted Chiang',
        review: [
            'No one does science fiction better than Ted Chiang, and this book is no exception. It’s filled with tons of super interesting scientific and technological concepts in the form of short stories, each one more unique than the last.',
            'It’s also a quick read if you’re just looking for some brain candy. They made a movie version out of one of the stories which is also really good.'
        ]
    },
    {
        title: 'The Almanack of Naval Ravikant',
        author: 'Naval Ravikant',
        review: [
            'Naval’s track record as an entrepreneur and investor speaks for itself. Beyond that, he has some great takes on life and the pursuit of happiness.',
            'The book basically aggregates all of his best musings in one place, and it offers a great guide for anyone who might be lost or looking for some direction in their career.'
        ],
        quote: 'The direction that you’re heading in matters more than how fast you’re moving. Being right about the direction is far more important than the speed that you’re traveling.'
    },
    {
        title: 'Digital Minimalism',
        author: 'Cal Newport',
        review: [
            'I think it goes without saying that the distractions of the digital age are insane - far more than we are capable of handling as humans. This book offers a practical guide for stripping down to the essentials.',
            'I’ve found myself returning to this book many times, and it’s a great reminder of how you can keep your sanity in the digital age.'
        ],
    },
    {
        title: 'The Courage to Be Disliked',
        author: 'Ichiro Kishimi',
        review: [
            'Another book that I find myself turning back to again and again - this one is perfect if you want a better grasp of your emotions and how to manage the expectations of others.',
            'The author argues that the past does not and cannot define you, and that no one has control over the way you deal with emotions but yourself. A simple and powerful message that is well worth the read.'
        ],
    },
    {
        title: 'The Sweaty Startup',
        author: 'Nick Huber',
        review: [
            'A super practical book for anyone that wants to get into entrepreneurship but doesn’t know where to start. You don’t need a sexy idea to start a company - you just need to be willing to work hard and learn as you go.',
            'There is so much opportunity on the other side of being willing to slog through adversity on a long enough time horizon.',
            'More specifically, Nick encourages you to look at outdated industries where, while competition may be fierce, the barriers are low (i.e. roofing, self storage). All you have to do is out-execute the competition.',
        ],
    },
    {
        title: 'Never Enough',
        author: 'Andrew Wilkinson',
        review: [
            'Andrew shares his own journey through entrepreneurship and, by all accounts, he made it to the very top - only to realize how vacuous the pursuit of money and success really is.',
            'The book is a powerful reminder that conventional success is not the end goal, and that there is WAY more to life than just chasing after money. This book significantly changed my motives for entrepreneurship.'
        ],
    },
]