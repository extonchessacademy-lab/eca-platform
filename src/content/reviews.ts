/** Parent reviews from ECA's Facebook page and website (as shown on the approved prototype). Facebook recommendations count as 5 stars. */
export interface PublicReview {
  name: string;
  source: string;
  when: string;
  kind: "recommends" | "stars";
  text: string;
}

export const REVIEWS: PublicReview[] = [
  {
    "name": "Pallavi Guduru",
    "source": "Facebook",
    "when": "2 years ago",
    "kind": "recommends",
    "text": "Coach PM has coached for both my kids at ECA. He is a very dedicated coach and is extremely passionate about imparting knowledge to the kids. He has a great bonding with the kids he teaches as well. He has definitely helped both my kids in their game and in sustaining their interest in the game. Definitely recommend ECA."
  },
  {
    "name": "Shrijith Shirnali",
    "source": "Facebook",
    "when": "3 years ago",
    "kind": "recommends",
    "text": "One of the best coaching that I have come across. Coach PM takes a personal interest in each of his students and gives them the right feedback at the right time, so that they improve by the day and tournament over tournament! I personally want to thank Coach PM for all the efforts he has put in to go through Atharva’s games and to point out what he has to improve upon, while also highlighting his strengths."
  },
  {
    "name": "Eric Arnold",
    "source": "Facebook",
    "when": "4 years ago",
    "kind": "recommends",
    "text": "My son has been with ECA for many years and has really seen great improvement with his skills and knowledge of the game. Coach PM is a great instructor and works very well with the kids. Highly recommended!!"
  },
  {
    "name": "Trupti Lohokare",
    "source": "Facebook",
    "when": "5 years ago",
    "kind": "recommends",
    "text": "Coach PM is an amazing coach. He is passionate about this sport and works well with kids of different age group to share the same passion. Definitely recommend this place. My son has been with ECA for more than a year now. He has improved his game a lot technically and has fun playing. Coach PM is very professional and friendly, methodical yet flexible in his approach. Even during COVID, Coach PM never stopped the learning process; he instead made it fully virtual and we are ever thankful for that. I have observed that the kids love being in the class and participate very actively in class. From a novice my son has become a wonderful chess player with the coach constantly encouraging and facilitating his improvement. Coach PM is passionate about chess and you can see that coming through in his coaching and in his students. Thank you for the extra hours of support you give us all especially during tournaments and tournament prep. Thanks Coach PM and ECA!"
  },
  {
    "name": "Neetu Verma",
    "source": "Facebook",
    "when": "5 years ago",
    "kind": "recommends",
    "text": "My son has been a student at ECA for couple years and absolutely loves it. Not only he has learnt good chess strategies but has also learnt life skills of not giving up and keep trying! I know Coach PM personally and he enjoys working with kids. He is not only passionate about chess but takes personal interest in trying to help kids reach their full potential. We love to be part of ECA!"
  },
  {
    "name": "Vandana Singh",
    "source": "Facebook",
    "when": "7 years ago",
    "kind": "recommends",
    "text": "My son attended their summer camps for 2 weeks and loves it! Great experienced instructors and very focused. Highly recommend. Thank you for providing my child a safe secure environment and for your guidance 😊"
  },
  {
    "name": "Aparna Menon",
    "source": "Facebook",
    "when": "7 years ago",
    "kind": "recommends",
    "text": "ECA provides a safe environment for children to pursue their passion in chess while following a very structured, at times rigorous, but always fun coaching schedule. Highly recommended for both the casual chess enthusiasts as well as the hardcore chess fanatics!"
  },
  {
    "name": "Dipali Bagwe",
    "source": "Facebook",
    "when": "7 years ago",
    "kind": "recommends",
    "text": "Had been looking for a good chess coaching for my son. Happy to have found ECA. Coach PM is very dedicated, motivating and involved. ECA rocks!"
  },
  {
    "name": "Rajiv Anand",
    "source": "Facebook",
    "when": "8 years ago",
    "kind": "recommends",
    "text": "Coach PM has been very structured in the way he teaches with levels and also organizing quads and arranging USCF membership to keep my daughter engaged in the theory and practicals of chess!!"
  },
  {
    "name": "Revathi Suryadevara",
    "source": "Facebook",
    "when": "8 years ago",
    "kind": "recommends",
    "text": "I have been struggling to find a proper coach to my kid since 2 years. Finding ECA is like a treasure for me. Coach PM is very dedicated and sincere. Not only he makes the students put all their efforts to learn, he himself works a lot on the material to give kids the best. His curriculum on his website itself shows how much he works. Even though it’s a group class, Coach PM evaluates each kid and teaches accordingly to progress them. My kid loves going to ECA."
  },
  {
    "name": "Yasmeen Banu",
    "source": "Facebook",
    "when": "8 years ago",
    "kind": "recommends",
    "text": "ECA is the go-to place for anyone who wants their kids to take chess to the next level. Coach PM has the passion for the game and loves to share his passion to the kids. He is very dedicated and has a well defined curriculum. Coach PM is open to feedback and very prompt to address concerns. My kid likes going to ECA."
  },
  {
    "name": "Visala Marni",
    "source": "ECA website",
    "when": "8 years ago",
    "kind": "stars",
    "text": "Honestly we wanted to give a try to see if our son can get some guidance and coaching to learn chess. Once we met the teacher we strongly felt this is the place for our son to improve his skills and take his game to the next level. Specially Coach PM is not only very organized and passionate about the game but also he understands the parents and students perspective and put the same into practice. Overall we are very happy and satisfied with our son’s progress in last few weeks. He is one of the coaches who believes in the process more than the promising attractive results."
  },
  {
    "name": "pavanchalla",
    "source": "ECA website",
    "when": "8 years ago",
    "kind": "stars",
    "text": "As a parent, I can see that the kids are enjoying to play chess after taking these classes. The coach is amazing, and the approach that was taken to make chess fun for kids is the best. Kids were taught not only on the techniques and technical values in the game, but also meticulous behavior while playing the game which makes kids successful. The best part is the honest feedback from the coach time to time. My kid has drastically improved in chess within first two classes and boosted himself into the tournament. My 9 yr old stood 1st in the under-13 tournament. I feel that we are lucky to have ECA in our area and I strongly recommend this academy if you are looking for one."
  }
];
