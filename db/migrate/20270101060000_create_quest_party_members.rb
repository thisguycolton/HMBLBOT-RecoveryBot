# ACID QUEST party play: people watching the Guide's screen share join the journey from their own
# phone with a nickname and a pixel character (no account), walk behind the traveler and tap a vote
# at forks. Rows are short-lived (deleted when the journey ends or a day after their last visit).
# quest_sessions.party is the Guide's side (joining open, the fork on screen, name tags);
# users.quest_look is a signed-in member's saved character.
class CreateQuestPartyMembers < ActiveRecord::Migration[8.0]
  def change
    create_table :quest_party_members do |t|
      t.references :quest_session, null: false, foreign_key: true
      t.string :token, null: false
      t.string :nickname, null: false
      t.jsonb :look, null: false, default: {}
      t.string :vote
      t.datetime :last_seen_at, null: false
      t.datetime :removed_at
      t.timestamps
    end
    add_index :quest_party_members, :token, unique: true
    add_column :quest_sessions, :party, :jsonb, null: false, default: {}
    add_column :users, :quest_look, :jsonb
  end
end
