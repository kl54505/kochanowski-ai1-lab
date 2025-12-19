<?php

/** @var \App\Model\Supercar[] $supercars */
/** @var \App\Service\Router $router */

$title = 'Supercars List';
$bodyClass = 'index';

ob_start(); ?>
    <h1>Supercars List</h1>

    <a href="<?= $router->generatePath('supercar-create') ?>">Create new</a>

    <ul class="index-list">
        <?php foreach ($supercars as $supercar): ?>
            <li><h3><?= $supercar->getBrand() ?> <?= $supercar->getModel() ?></h3>
                <ul class="action-list">
                    <li><a href="<?= $router->generatePath('supercar-show', ['id' => $supercar->getId()]) ?>">Details</a></li>
                    <li><a href="<?= $router->generatePath('supercar-edit', ['id' => $supercar->getId()]) ?>">Edit</a></li>
                </ul>
            </li>
        <?php endforeach; ?>
    </ul>

<?php $main = ob_get_clean();

include __DIR__ . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'base.html.php';