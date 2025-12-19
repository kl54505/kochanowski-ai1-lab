<?php
namespace App\Model;

use App\Service\Config;

class Supercar
{
    private ?int $id = null;
    private ?string $brand = null;
    private ?string $model = null;
    private ?int $horsepower = null;
    private ?int $year = null;
    private ?int $price = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(?int $id): Supercar
    {
        $this->id = $id;
        return $this;
    }

    public function getBrand(): ?string
    {
        return $this->brand;
    }

    public function setBrand(?string $brand): Supercar
    {
        $this->brand = $brand;
        return $this;
    }

    public function getModel(): ?string
    {
        return $this->model;
    }

    public function setModel(?string $model): Supercar
    {
        $this->model = $model;
        return $this;
    }

    public function getHorsepower(): ?int
    {
        return $this->horsepower;
    }

    public function setHorsepower(?int $horsepower): Supercar
    {
        $this->horsepower = $horsepower;
        return $this;
    }

    public function getYear(): ?int
    {
        return $this->year;
    }

    public function setYear(?int $year): Supercar
    {
        $this->year = $year;
        return $this;
    }

    public function getPrice(): ?int
    {
        return $this->price;
    }

    public function setPrice(?int $price): Supercar
    {
        $this->price = $price;
        return $this;
    }

    public static function fromArray($array): Supercar
    {
        $supercar = new self();
        $supercar->fill($array);
        return $supercar;
    }

    public function fill($array): Supercar
    {
        if (isset($array['id']) && ! $this->getId()) {
            $this->setId($array['id']);
        }
        if (isset($array['brand'])) {
            $this->setBrand($array['brand']);
        }
        if (isset($array['model'])) {
            $this->setModel($array['model']);
        }
        if (isset($array['horsepower'])) {
            $this->setHorsepower($array['horsepower']);
        }
        if (isset($array['year'])) {
            $this->setYear($array['year']);
        }
        if (isset($array['price'])) {
            $this->setPrice($array['price']);
        }
        return $this;
    }

    public static function findAll(): array
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = 'SELECT * FROM supercar';
        $statement = $pdo->prepare($sql);
        $statement->execute();

        $supercars = [];
        $supercarsArray = $statement->fetchAll(\PDO::FETCH_ASSOC);
        foreach ($supercarsArray as $supercarArray) {
            $supercars[] = self::fromArray($supercarArray);
        }
        return $supercars;
    }

    public static function find($id): ?Supercar
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = 'SELECT * FROM supercar WHERE id = :id';
        $statement = $pdo->prepare($sql);
        $statement->execute(['id' => $id]);

        $supercarArray = $statement->fetch(\PDO::FETCH_ASSOC);
        if (! $supercarArray) {
            return null;
        }
        return Supercar::fromArray($supercarArray);
    }

    public function save(): void
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        if (! $this->getId()) {
            $sql = "INSERT INTO supercar (brand, model, horsepower, year, price) VALUES (:brand, :model, :horsepower, :year, :price)";
            $statement = $pdo->prepare($sql);
            $statement->execute([
                'brand' => $this->getBrand(),
                'model' => $this->getModel(),
                'horsepower' => $this->getHorsepower(),
                'year' => $this->getYear(),
                'price' => $this->getPrice(),
            ]);
            $this->setId($pdo->lastInsertId());
        } else {
            $sql = "UPDATE supercar SET brand = :brand, model = :model, horsepower = :horsepower, year = :year, price = :price WHERE id = :id";
            $statement = $pdo->prepare($sql);
            $statement->execute([
                ':brand' => $this->getBrand(),
                ':model' => $this->getModel(),
                ':horsepower' => $this->getHorsepower(),
                ':year' => $this->getYear(),
                ':price' => $this->getPrice(),
                ':id' => $this->getId(),
            ]);
        }
    }

    public function delete(): void
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = "DELETE FROM supercar WHERE id = :id";
        $statement = $pdo->prepare($sql);
        $statement->execute([
            ':id' => $this->getId(),
        ]);

        $this->setId(null);
        $this->setBrand(null);
        $this->setModel(null);
        $this->setHorsepower(null);
        $this->setYear(null);
        $this->setPrice(null);
    }
}