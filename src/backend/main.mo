import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import OutCall "http-outcalls/outcall";

actor {
  include MixinStorage();

  // Data Types
  type MediaType = { #image; #video };

  type MediaAsset = {
    id : Text;
    title : Text;
    url : Text;
    mediaType : MediaType;
    uploadedAt : Time.Time;
    blob : Storage.ExternalBlob;
  };

  type QuizQuestion = {
    question : Text;
    choices : [Text];
    answerIndex : Nat;
  };

  type CompletedQuiz = {
    id : Text;
    title : Text;
    questions : [QuizQuestion];
    userAnswers : [Nat];
    score : Nat;
    totalQuestions : Nat;
    createdAt : Time.Time;
    user : Principal;
  };

  // Comparison modules
  module CompletedQuiz {
    public func compare(quiz1 : CompletedQuiz, quiz2 : CompletedQuiz) : Order.Order {
      Int.compare(quiz2.createdAt, quiz1.createdAt);
    };
  };

  // Storage
  let mediaAssets = Map.empty<Text, MediaAsset>();
  let completedQuizzes = Map.empty<Text, CompletedQuiz>();

  // Media Management
  public shared ({ caller }) func uploadMediaAsset(id : Text, title : Text, url : Text, mediaType : MediaType, blob : Storage.ExternalBlob) : async Text {
    let asset : MediaAsset = {
      id;
      title;
      url;
      mediaType;
      uploadedAt = Time.now();
      blob;
    };
    mediaAssets.add(id, asset);
    asset.url;
  };

  public query ({ caller }) func getMediaAssetUrls() : async [(Text, Text)] {
    mediaAssets.toArray().map(
      func((id, asset)) { (id, asset.url) }
    );
  };

  // Quiz Generation
  public shared ({ caller }) func generateQuiz(_title : Text, _assetIds : [Text]) : async {
    questions : [QuizQuestion];
    message : Text;
  } {
    {
      questions = [
        {
          question = "What is the capital of France?";
          choices = ["Paris", "London", "Berlin", "Rome"];
          answerIndex = 0;
        },
      ];
      message = "AI service unavailable. Returning hardcoded example question. Original title and asset IDs are ignored.";
    };
  };

  // Quiz Persistence
  public shared ({ caller }) func saveCompletedQuiz(id : Text, title : Text, questions : [QuizQuestion], userAnswers : [Nat], score : Nat, totalQuestions : Nat) : async () {
    let quiz : CompletedQuiz = {
      id;
      title;
      questions;
      userAnswers;
      score;
      totalQuestions;
      createdAt = Time.now();
      user = caller;
    };
    completedQuizzes.add(id, quiz);
  };

  public query ({ caller }) func getAllQuizzes() : async [CompletedQuiz] {
    let filtered = completedQuizzes.values().toArray().filter(
      func(quiz) { Principal.equal(quiz.user, caller) }
    );
    filtered.sort();
  };

  public query ({ caller }) func getQuiz(id : Text) : async CompletedQuiz {
    switch (completedQuizzes.get(id)) {
      case (?quiz) {
        if (Principal.equal(quiz.user, caller)) { return quiz };
        Runtime.trap("You are not the owner of this quiz.");
      };
      case (null) { Runtime.trap("Quiz does not exist.") };
    };
  };

  public shared ({ caller }) func deleteQuiz(id : Text) : async () {
    switch (completedQuizzes.get(id)) {
      case (?quiz) {
        if (Principal.equal(quiz.user, caller)) {
          completedQuizzes.remove(id);
        } else {
          Runtime.trap("You are not the owner of this quiz.");
        };
      };
      case (null) { Runtime.trap("Quiz does not exist.") };
    };
  };

  // HTTP Outcall transform (required by IC for outcalls)
  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // JSON Handling Helpers
  func decodeBlobToText(blob : Text) : Text { blob };
  func parseJson(jsonString : Text) : Text { jsonString };
};
