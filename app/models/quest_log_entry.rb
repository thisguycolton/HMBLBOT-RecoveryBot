class QuestLogEntry < ApplicationRecord
  # round: a whole-room moment at Echo Canyon, the Bridge of Voices or the Weather Vane
  KINDS = %w[move encounter draw share pass fork item obstacle help gate round].freeze

  belongs_to :quest_session
  belongs_to :topic, optional: true

  validates :kind, inclusion: { in: KINDS }
end
