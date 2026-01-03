const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const checkDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        const User = mongoose.model('User', new mongoose.Schema({}));
        const userCount = await User.countDocuments();
        console.log('User count:', userCount);

        const Course = mongoose.model('Course', new mongoose.Schema({}));
        const courseCount = await Course.countDocuments();
        console.log('Course count:', courseCount);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkDB();
