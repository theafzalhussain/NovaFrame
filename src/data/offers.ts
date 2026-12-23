export const offers = [
  { id:"digital-marketing", title:"Digital Marketing", unit:"month",
    note:"Monthly fees cover creative work and account management. You pay ad spend directly to Google or Meta. Supply your footage or request a separate shoot quote.",
    plans:[
      {key:"social",name:"Social",price:5000,features:["Instagram & Facebook management","8 designed posts and 2 edited reels","Captions, scheduling and approvals"]},
      {key:"studio",name:"Studio",price:7500,features:["Instagram & Facebook management","12 designed posts and 4 edited reels","Captions and a monthly content calendar","Meta Ads setup and management"]},
      {key:"reach",name:"Reach",price:10000,features:["Instagram & Facebook management","16 designed posts and 6 edited reels","Captions and a monthly content calendar","Meta Ads and Google Search Ads management"]}
    ]},
  { id:"digital-invitations",title:"Digital Invitation Design",unit:"invitation",
    note:"One-time pricing for one occasion. Share your event details, photos and preferred language. Delivery starts after we receive your materials.",
    plans:[
      {key:"classic",name:"Classic",price:999,features:["Personalised single-page invitation","WhatsApp-ready image and PDF","One revision round"]},
      {key:"signature",name:"Signature",price:1999,features:["Custom design for up to 3 functions","Photo layout and matching reminder card","Shareable images and linked PDF with map","Two revision rounds"]},
      {key:"cinematic",name:"Cinematic",price:3000,features:["Signature invitation set","Choose a 45-second invitation video or a mini website","Video includes music. Website includes RSVP, map, countdown, gallery and WhatsApp sharing","Two revision rounds"]}
    ]}
];
export const money = (price:number) => "₹"+price.toLocaleString("en-IN");
