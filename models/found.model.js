import mongoose from "mongoose";

const foundSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  imageUrl: {
    type: String
  },
  imageEmbedding: {
    type: [Number],
    default: []
  },
  textEmbedding: {
    type: [Number],
    default: []
  },
  location: {
    type: String,
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  }
}, { 
  timestamps: true
});

foundSchema.index({ title: 'text', description: 'text' });

const Found = mongoose.model('Found', foundSchema);

export default Found;