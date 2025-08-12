import mongoose from 'mongoose';
import { config } from '../config/env.js';
import { Department } from '../models/Department.js';
import { Module } from '../models/Module.js';

const data = [
  {
    name: 'Secondary Education',
    modules: ['Exam Screening', 'WAEC Exam Monitoring', 'NECO Exam Monitoring']
  },
  {
    name: 'Planning, Research & Statistics',
    modules: ['School Infrastructure Analysis', 'Publication', 'Academic Resources', 'Store', 'Book Fair']
  },
  {
    name: 'Quality Assurance',
    modules: ['Quality']
  },
  {
    name: 'Exams and Records',
    modules: ['Issuance of Attestation', 'Conduct of Placement into JS1 & SS1', 'BECE Documentation', 'BECE Monitoring', 'BECE Report']
  },
  {
    name: 'Roadmap Interface',
    modules: ['Teacher Info', 'Student Info', 'BECE Exam Monitoring']
  }
];

const keyify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');

(async () => {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Connected to DB');
    await Module.deleteMany({});
    await Department.deleteMany({});

    for (const d of data) {
      const dept = await Department.create({ name: d.name });
      for (const m of d.modules) {
        await Module.create({ name: m, key: keyify(m), department: dept._id });
      }
    }
    console.log('Seed complete');
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();