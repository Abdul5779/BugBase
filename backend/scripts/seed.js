/*
 * Sample data for BugBase.
 *
 *   npm run seed        replace sample bugs (and their comments/history) with a fresh set
 *   npm run seed:clear  remove sample data only
 *
 * Sample documents carry a hidden `sample: true` flag. This script never touches bugs you created yourself.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const mongoose = require('mongoose');
const Bug = require('../models/Bug');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;
const now = Date.now();
const ago = (days, hours = 0) => new Date(now - days * DAY - hours * HOUR);

// status history: list of [status, daysAgo, hoursAgo, actor]
const BUGS = [
  {
    title: 'Checkout total rounds to the wrong cent',
    description: 'Order totals with three or more discounted items are off by one cent compared with the invoice.',
    priority: 'High', component: 'Checkout', assignee: 'Sara Khan', tags: ['payments', 'regression'],
    stepsToReproduce: '1. Add three items with a 15% discount\n2. Go to checkout\n3. Compare the total with the emailed invoice',
    environment: 'Production, Chrome 131, Windows 11',
    reporter: 'Omar Ali', created: [3, 4],
    history: [['In Progress', 2, 20, 'Sara Khan']],
    comments: [
      ['Sara Khan', 'Reproduced. Looks like we round each line instead of the final total.', 2, 21],
      ['Omar Ali', 'Finance flagged 42 affected orders this week.', 2, 6],
    ],
  },
  {
    title: 'Password reset email never arrives for Outlook addresses',
    description: 'Users on outlook.com and hotmail.com report that the reset link never reaches their inbox or spam.',
    priority: 'High', component: 'Auth', assignee: 'Daniel Brooks', tags: ['email'],
    stepsToReproduce: '1. Request a password reset for an outlook.com address\n2. Wait 10 minutes',
    environment: 'Production',
    reporter: 'Priya Nair', created: [1, 9],
    history: [],
    comments: [['Daniel Brooks', 'Checking the mail provider logs. Might be an SPF record issue.', 1, 2]],
  },
  {
    title: 'Search returns no results for queries with accents',
    description: 'Searching "café" or "naïve" returns nothing, while "cafe" works.',
    priority: 'Medium', component: 'Search', assignee: 'Mei Chen', tags: ['i18n'],
    stepsToReproduce: '1. Type "café" in the search box\n2. Press Enter',
    environment: 'Staging and production',
    reporter: 'Sara Khan', created: [9, 2],
    history: [['In Progress', 6, 5, 'Mei Chen']],
    comments: [['Mei Chen', 'Need accent-insensitive collation on the search index.', 6, 4]],
  },
  {
    title: 'Dashboard chart overlaps the legend on small laptops',
    description: 'At widths around 1280px the revenue chart draws over its legend.',
    priority: 'Low', component: 'Dashboard', tags: ['ui', 'responsive'],
    environment: 'Chrome 131, 1280×800',
    reporter: 'Mei Chen', created: [12, 7],
    history: [],
    comments: [['Daniel Brooks', 'Could we move the legend below the chart under 1366px?', 11, 3]],
  },
  {
    title: 'API returns 500 when the page size is zero',
    description: 'GET /orders?limit=0 crashes instead of returning a validation error.',
    priority: 'Medium', component: 'API', assignee: 'Omar Ali', tags: ['validation'],
    stepsToReproduce: 'curl "/api/orders?limit=0"',
    environment: 'All environments',
    reporter: 'Daniel Brooks', created: [20, 3],
    history: [['In Progress', 18, 2, 'Omar Ali'], ['Resolved', 17, 6, 'Omar Ali']],
    comments: [['Omar Ali', 'Fixed: limit now defaults to 20 and must be between 1 and 100.', 17, 6]],
  },
  {
    title: 'Session expires while the user is still typing a long form',
    description: 'Users filling in the support form for more than 15 minutes lose their text when they submit.',
    priority: 'High', component: 'Auth', assignee: 'Daniel Brooks', tags: ['ux', 'data-loss'],
    stepsToReproduce: '1. Open the support form\n2. Wait 16 minutes\n3. Submit',
    environment: 'Production',
    reporter: 'Priya Nair', created: [6, 1],
    history: [['In Progress', 4, 3, 'Daniel Brooks']],
    comments: [
      ['Priya Nair', 'Three support tickets mention this today.', 5, 22],
      ['Daniel Brooks', 'Plan: refresh the session on keystroke and keep a local draft.', 4, 2],
    ],
  },
  {
    title: 'Order confirmation page flashes unstyled for a second',
    description: 'The confirmation page renders without styles briefly before the CSS loads.',
    priority: 'Low', component: 'Checkout', tags: ['ui', 'performance'],
    environment: 'Firefox 133',
    reporter: 'Sara Khan', created: [15, 5],
    history: [],
    comments: [['Omar Ali', 'Probably the stylesheet loading after the redirect. Low impact.', 14, 2]],
  },
  {
    title: 'Push notifications arrive twice on Android',
    description: 'Every order update notification is delivered twice on Android devices.',
    priority: 'Medium', component: 'Notifications', assignee: 'Priya Nair', tags: ['mobile'],
    environment: 'Android 14, app 3.2.0',
    reporter: 'Omar Ali', created: [27, 2],
    history: [['In Progress', 25, 4, 'Priya Nair'], ['Resolved', 22, 8, 'Priya Nair']],
    comments: [['Priya Nair', 'Duplicate device tokens after reinstall. Now deduplicated on register.', 22, 8]],
  },
  {
    title: 'Monthly report CSV uses the wrong date format',
    description: 'Exported dates appear as MM/DD/YYYY even when the account locale is UK.',
    priority: 'Low', component: 'Reports', assignee: 'Mei Chen', tags: ['export', 'i18n'],
    stepsToReproduce: '1. Set locale to English (UK)\n2. Export the monthly report',
    reporter: 'Daniel Brooks', created: [31, 6],
    history: [['Resolved', 29, 3, 'Mei Chen']],
    comments: [
      ['Mei Chen', 'Dates now follow the account locale.', 29, 3],
      ['Daniel Brooks', 'Checked with a UK account, looks right.', 28, 7],
    ],
  },
  {
    title: 'Mobile menu cannot be closed with the back button',
    description: 'On mobile web, the open navigation menu stays open after pressing the browser back button.',
    priority: 'Medium', component: 'Mobile web', tags: ['mobile', 'navigation'],
    environment: 'Safari iOS 18',
    reporter: 'Mei Chen', created: [4, 8],
    history: [],
    comments: [['Sara Khan', 'Also happens on Chrome for Android.', 3, 9]],
  },
  {
    title: 'Invoice PDF cuts off long company names',
    description: 'Company names longer than 40 characters are truncated without an ellipsis on invoices.',
    priority: 'Low', component: 'Reports', tags: ['pdf'],
    reporter: 'Priya Nair', created: [10, 3],
    history: [],
    comments: [['Mei Chen', 'The PDF template has a fixed-width cell; wrapping should be an easy fix.', 9, 6]],
  },
  {
    title: 'Rate limiter blocks the whole office behind one IP',
    description: 'Customers behind a shared corporate IP get 429 errors after a few minutes of normal use.',
    priority: 'High', component: 'API', assignee: 'Omar Ali', tags: ['infrastructure'],
    environment: 'Production',
    reporter: 'Sara Khan', created: [0, 7],
    history: [],
    comments: [
      ['Omar Ali', 'Two enterprise customers affected so far. Looking at per-user limits instead of per-IP.', 0, 5],
      ['Sara Khan', 'Support has a workaround: ask them to sign in, logged-in users get a higher limit.', 0, 3],
    ],
  },
  {
    title: 'Saved filters reset after logging out',
    description: 'Dashboard filters are not persisted between sessions.',
    priority: 'Medium', component: 'Dashboard', assignee: 'Mei Chen', tags: ['ux'],
    reporter: 'Omar Ali', created: [18, 1],
    history: [['In Progress', 13, 2, 'Mei Chen'], ['Resolved', 11, 5, 'Mei Chen']],
    comments: [['Omar Ali', 'Confirmed fixed on staging.', 11, 2]],
  },
  {
    title: 'Coupon field accepts expired codes',
    description: 'Expired coupon codes are accepted at checkout and the discount is applied.',
    priority: 'Medium', component: 'Checkout', assignee: 'Sara Khan', tags: ['payments'],
    stepsToReproduce: '1. Enter coupon SUMMER24\n2. Apply',
    environment: 'Production',
    reporter: 'Daniel Brooks', created: [7, 4],
    history: [],
    comments: [
      ['Sara Khan', 'Expiry is checked on the client only. Moving the check to the server.', 6, 1],
      ['Daniel Brooks', 'Marketing wants this fixed before the weekend campaign.', 5, 3],
    ],
  },
  {
    title: 'Profile photo upload fails for HEIC images',
    description: 'Uploading a photo taken on an iPhone shows "Unsupported file" with no guidance.',
    priority: 'Low', component: 'Mobile web', assignee: 'Priya Nair', tags: ['uploads'],
    environment: 'Safari iOS 18',
    reporter: 'Sara Khan', created: [34, 2],
    history: [['In Progress', 30, 6, 'Priya Nair'], ['Resolved', 26, 4, 'Priya Nair']],
    comments: [['Priya Nair', 'Now converting HEIC to JPEG on upload.', 26, 4]],
  },
];

async function clearSamples() {
  const ids = (await Bug.find({ sample: true }).select('_id').lean()).map((b) => b._id);
  const [comments, activity, bugs] = await Promise.all([
    Comment.deleteMany({ $or: [{ sample: true }, { bug: { $in: ids } }] }),
    Activity.deleteMany({ $or: [{ sample: true }, { bug: { $in: ids } }] }),
    Bug.deleteMany({ sample: true }),
  ]);
  return { bugs: bugs.deletedCount, comments: comments.deletedCount, activity: activity.deletedCount };
}

async function buildDocs() {
  const bugs = [];
  const comments = [];
  const activity = [];

  for (const spec of BUGS) {
    const _id = new mongoose.Types.ObjectId();
    const createdAt = ago(...spec.created);
    let status = 'Open';
    let updatedAt = createdAt;

    activity.push({ bug: _id, bugTitle: spec.title, actor: spec.reporter, type: 'created', createdAt, sample: true });

    for (const [next, d, h, actor] of spec.history) {
      const at = ago(d, h);
      activity.push({
        bug: _id, bugTitle: spec.title, actor, type: 'updated',
        changes: [{ field: 'status', from: status, to: next }], createdAt: at, sample: true,
      });
      status = next;
      if (at > updatedAt) updatedAt = at;
    }

    for (const [author, body, d, h] of spec.comments) {
      const at = ago(d, h);
      comments.push({ bug: _id, author, body, createdAt: at, updatedAt: at, sample: true });
      activity.push({ bug: _id, bugTitle: spec.title, actor: author, type: 'commented', createdAt: at, sample: true });
    }

    const doc = {
      _id,
      title: spec.title,
      description: spec.description,
      priority: spec.priority,
      status,
      assignee: spec.assignee,
      component: spec.component,
      tags: spec.tags,
      stepsToReproduce: spec.stepsToReproduce,
      environment: spec.environment,
      commentCount: spec.comments.length,
      sample: true,
      createdAt,
      updatedAt,
    };
    for (const key of Object.keys(doc)) if (doc[key] === undefined) delete doc[key];

    // Validate against the schema before writing (raw inserts keep our historical timestamps)
    try {
      await new Bug(doc).validate();
    } catch (err) {
      throw new Error(`Invalid sample bug "${spec.title}": ${err.message}`);
    }
    bugs.push(doc);
  }
  return { bugs, comments, activity };
}

async function main() {
  const clearOnly = process.argv.includes('--clear');
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set. Create backend/.env first (see .env.example).');

  await mongoose.connect(process.env.MONGO_URI);
  const removed = await clearSamples();
  console.log(`Removed previous sample data: ${removed.bugs} bugs, ${removed.comments} comments, ${removed.activity} history entries`);

  if (!clearOnly) {
    const { bugs, comments, activity } = await buildDocs();
    await Bug.collection.insertMany(bugs);
    await Comment.collection.insertMany(comments);
    await Activity.collection.insertMany(activity);
    console.log(`Inserted sample data: ${bugs.length} bugs, ${comments.length} comments, ${activity.length} history entries`);
  }

  const realBugs = await Bug.countDocuments({ sample: { $ne: true } });
  console.log(`Your own bugs (untouched): ${realBugs}`);
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
