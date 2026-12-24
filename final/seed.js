require('dotenv').config();

const mongoose = require('mongoose');
const Product = require('./models/Product');

// Roll number FA24-BCS-113 -> N = 13 -> P = (13 mod 5) + 8 = 11 products
const products = [
    {
        name: 'Around the World in Eighty Days',
        price: 810,
        category: 'Adventure',
        image: '/images/around-world.svg',
        description: 'By Jules Verne. Phileas Fogg wagers half his fortune that he can circle the globe in eighty days, racing across continents by steamer, rail and balloon alongside his resourceful valet Passepartout.',
        stock: 9
    },
    {
        name: 'The Hound of the Baskervilles',
        price: 880,
        category: 'Mystery',
        image: '/images/hound-baskervilles.svg',
        description: 'By Arthur Conan Doyle. Sherlock Holmes and Dr. Watson investigate an ancient family curse haunting the misty moors of Devonshire after the sudden death of Sir Charles Baskerville.',
        stock: 2
    },
    {
        name: 'Jane Eyre',
        price: 920,
        category: 'Fiction',
        image: '/images/jane-eyre.svg',
        description: 'By Charlotte Brontë. An orphaned governess arrives at Thornfield Hall and discovers independence, moral courage and closely guarded secrets within its shadowed halls.',
        stock: 11
    },
    {
        name: 'The Secret Garden',
        price: 790,
        category: "Children's books",
        image: '/images/secret-garden.jpg',
        description: 'By Frances Hodgson Burnett. Young Mary Lennox uncovers a locked, neglected garden on her uncle\'s Yorkshire estate and brings both the garden and her family back to life.',
        stock: 7
    },
    {
        name: 'Frankenstein',
        price: 890,
        category: 'Fiction',
        image: '/images/frankenstein.jpg',
        description: 'By Mary Shelley. Driven by ambition, scientist Victor Frankenstein creates a living creature and must confront the tragic consequences of unchecked discovery and isolation.',
        stock: 1
    },
    {
        name: 'Little Women',
        price: 990,
        category: 'Fiction',
        image: '/images/little-women.jpg',
        description: 'By Louisa May Alcott. Follow Meg, Jo, Beth and Amy March as they grow from childhood into adulthood in nineteenth-century New England, bound together by warmth and ambition.',
        stock: 10
    },
    {
        name: 'Moby-Dick',
        price: 1250,
        category: 'Adventure',
        image: '/images/moby-dick.jpg',
        description: 'By Herman Melville. Narrated by the sailor Ishmael, this sweeping maritime epic follows Captain Ahab\'s obsessive voyage across the open seas in pursuit of the great white whale.',
        stock: 0
    },
    {
        name: 'Treasure Island',
        price: 750,
        category: 'Adventure',
        image: '/images/treasure-island.jpg',
        description: 'By Robert Louis Stevenson. Young Jim Hawkins finds a weathered treasure map and sets sail aboard the Hispaniola, encountering mutiny, cunning pirates and Long John Silver.',
        stock: 14
    },
    {
        name: "Alice's Adventures in Wonderland",
        price: 650,
        category: "Children's books",
        image: '/images/alice-wonderland.jpg',
        description: 'By Lewis Carroll. After tumbling down a rabbit hole, Alice wanders through a whimsical world of riddles, tea parties, the Cheshire Cat and the unpredictable Queen of Hearts.',
        stock: 2
    },
    {
        name: 'The Adventures of Sherlock Holmes',
        price: 950,
        category: 'Mystery',
        image: '/images/sherlock-holmes.jpg',
        description: 'By Arthur Conan Doyle. Twelve classic detective stories showcasing Sherlock Holmes\'s sharp powers of observation and deduction across Victorian London.',
        stock: 8
    },
    {
        name: 'Pride and Prejudice',
        price: 850,
        category: 'Fiction',
        image: '/images/pride-prejudice.jpg',
        description: 'By Jane Austen. Elizabeth Bennet values her independence and her judgement. When she meets the reserved Mr. Darcy, both discover how easily pride and prejudice can cloud first impressions.',
        stock: 12
    }
];

async function seedDatabase() {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        console.error('Error: MONGO_URI is not set in .env');
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        await Product.deleteMany({});

        // Insert with staggered timestamps so default newest-first ordering is deterministic
        const baseTime = Date.now() - products.length * 60000;
        const docsToInsert = products.map((item, idx) => ({
            ...item,
            createdAt: new Date(baseTime + idx * 60000),
            updatedAt: new Date(baseTime + idx * 60000)
        }));

        const inserted = await Product.insertMany(docsToInsert);
        console.log(`Seeded ${inserted.length} products into MongoDB.`);
    } catch (err) {
        console.error('Failed to seed MongoDB:', err.message);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();
