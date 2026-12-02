class CreateCountries < ActiveRecord::Migration[8.0]
  def change
   create_table :countries do |t|
      t.string :name, null: false
      t.string :iso_code, null: false
      t.string :currency_code, null: false

      t.timestamps
    end
    
    add_index :countries, :iso_code, unique: true
  end
end
