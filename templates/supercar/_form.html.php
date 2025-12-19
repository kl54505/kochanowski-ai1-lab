<?php

/** @var \App\Model\Supercar $supercar */

?>
<p>
    <label>Brand: <input type="text" name="supercar[brand]" value="<?= $supercar->getBrand() ?>"></label>
</p>
<p>
    <label>Model: <input type="text" name="supercar[model]" value="<?= $supercar->getModel() ?>"></label>
</p>
<p>
    <label>Horsepower: <input type="number" name="supercar[horsepower]" value="<?= $supercar->getHorsepower() ?>"></label>
</p>
<p>
    <label>Year: <input type="number" name="supercar[year]" value="<?= $supercar->getYear() ?>"></label>
</p>
<p>
    <label>Price (PLN): <input type="number" name="supercar[price]" value="<?= $supercar->getPrice() ?>"></label>
</p>